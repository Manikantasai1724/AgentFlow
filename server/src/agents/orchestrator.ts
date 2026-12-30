import { asError } from '../utils/errors';
import type { Id, ExecutionMemory, NodeOutput } from '../types';
import Execution from '../models/Execution';
import AgentMemory from '../models/AgentMemory';
import Workflow from '../models/Workflow';
import Notification from '../models/Notification';
import { planWorkflow } from './planner';
import { executeNode } from './execution';
import { validateNodeOutput } from './validation';
import { handleFailure } from './recovery';
import { logAgentEvent } from './monitoring';
import * as socket from '../config/socket';

// Helper to wait/sleep
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Helper to save variables context to Mongoose DB
async function saveMemory(executionId: Id, workflowId: Id, key: string, value: NodeOutput) {
  try {
    await AgentMemory.findOneAndUpdate(
      { execution: executionId, key },
      { workflow: workflowId, value },
      { upsert: true, new: true }
    );
  } catch (cause) {
    const err = asError(cause);
    console.error('Failed to save agent memory context:', err.message);
  }
}

// Helper to load all variables context for an execution run
async function loadMemory(executionId: Id): Promise<ExecutionMemory> {
  try {
    const memoryRecords = await AgentMemory.find({ execution: executionId });
    const memory: ExecutionMemory = Object.create(null);
    for (const record of memoryRecords) {
      memory[record.key] = record.value;
    }
    return memory;
  } catch (cause) {
    const err = asError(cause);
    console.error('Failed to load agent memory context:', err.message);
    return {};
  }
}

// Main execution orchestrator coordination loop
const runOrchestrator = async (executionId: Id) => {
  const startTime = Date.now();

  // Load execution snapshot details
  const execution = await Execution.findById(executionId);
  if (!execution) {
    console.error(`Orchestrator aborted: Execution ID ${executionId} not found.`);
    return;
  }

  // Load workflow document details to retrieve owner for notifications creation
  const workflowDoc = await Workflow.findById(execution.workflow);
  const ownerId = workflowDoc ? workflowDoc.owner : null;
  const workflowName = workflowDoc ? workflowDoc.name : 'Workflow';

  // Check LangGraph availability
  let langGraphStatus = 'not-installed';
  try {
    require.resolve('langgraph');
    langGraphStatus = 'available';
  } catch {
    // optional package
  }

  await logAgentEvent({
    executionId,
    workflowId: execution.workflow,
    agent: 'monitoring',
    level: 'info',
    message: `Initializing multi-agent execution orchestrator loop. LangGraph: '${langGraphStatus}'.`,
  });

  try {
    // Update execution status to RUNNING
    const claimed = await Execution.updateOne({ _id: executionId, status: 'PENDING' }, { status: 'RUNNING' });
    if (!claimed.modifiedCount) return;
    socket.broadcastExecutionStatus(executionId.toString(), { status: 'RUNNING' });

    // Step 1: Planner Agent establishes topological node order path
    const { orderedNodes } = await planWorkflow(execution, { _id: execution.workflow });

    // Step 2: Load variable context
    const contextMemory = await loadMemory(executionId);

    const resumed = new Set(Object.keys(contextMemory));
    const { edges } = execution.snapshot;
    const branches = new Set(orderedNodes.filter(node => node.type === 'condition-branch').map(node => node.id));
    const skipped = new Set<string>();
    // Step 3: Run planned nodes sequentially
    for (let i = 0; i < orderedNodes.length; i++) {
      const node = orderedNodes[i];

      // Refresh execution state to intercept cancellations / pauses
      const currentExec = await Execution.findById(executionId);
      if (!currentExec) return;
      if (currentExec.status === 'CANCELLED' || currentExec.status === 'PAUSED') {
        await logAgentEvent({
          executionId,
          workflowId: execution.workflow,
          nodeId: node.id,
          agent: 'monitoring',
          level: 'warning',
          message: `Execution run aborted: Thread state set to ${currentExec.status}.`,
        });
        return;
      }

      // Branch labels take priority. Unlabelled outputs follow canvas order (true, false).
      const incoming = edges.filter(edge => edge.target === node.id);
      const active = incoming.filter(edge => {
        if (skipped.has(edge.source)) return false;
        if (!branches.has(edge.source)) return true;
        const label = String(edge.sourceHandle || edge.label || '').toLowerCase();
        const positive = ['true', 'false'].includes(label) ? label === 'true'
          : edges.find(e => e.source === edge.source) === edge;
        return contextMemory[edge.source]?.result === positive;
      });
      if (incoming.length && !active.length) {
        skipped.add(node.id);
        await logAgentEvent({ executionId, workflowId: execution.workflow, nodeId: node.id,
          agent: 'monitoring', level: 'info', message: 'Skipped inactive branch: ' + node.data.label });
        continue;
      }
      contextMemory.input = active.length ? contextMemory[active[0].source] : execution.input;
      if (resumed.has(node.id)) continue;

      // Update current executing node
      currentExec.currentNodeId = node.id;
      await currentExec.save();
      socket.broadcastExecutionStatus(executionId.toString(), { status: 'RUNNING', currentNodeId: node.id });

      let output: NodeOutput;

      while (true) {
        if (!await Execution.exists({ _id: executionId, status: { $in: ['RUNNING', 'RETRYING'] } })) return;
        try {
          // Execute node
          output = await executeNode(node, currentExec, contextMemory);

          // Validate node output
          await validateNodeOutput(node, output, currentExec);

          break;
        } catch (cause) {
          const error = asError(cause);
          // Hand control to Recovery Agent
          const recoveryResult = await handleFailure(error, node, currentExec);

          if (recoveryResult.action === 'retry_with_backoff') {
            currentExec.status = 'RETRYING';
            currentExec.retryCount += 1;
            await currentExec.save();
            socket.broadcastExecutionStatus(executionId.toString(), { status: 'RETRYING', retryCount: currentExec.retryCount });

            if (ownerId) await Notification.create({
              owner: ownerId, workflow: execution.workflow, execution: executionId,
              type: 'warning', title: 'Retrying workflow step',
              message: 'Retry ' + currentExec.retryCount + ' for ' + node.data.label,
            });
            // Exponential backoff sleep wait
            await sleep(recoveryResult.delay);
          } else {
            // Escalate $\rightarrow$ Mark execution as FAILED and abort
            currentExec.status = 'FAILED';
            currentExec.error = {
              message: error.message,
              stack: error.stack,
              code: recoveryResult.classification,
            };
            await currentExec.save();

            // Create notification alert record
            if (ownerId) {
              await Notification.create({
                owner: ownerId,
                workflow: execution.workflow,
                execution: executionId,
                type: 'failure',
                title: 'Workflow Run Failed',
                message: `Step "${node.data.label}" in "${workflowName}" failed: ${error.message}`
              });
            }

            socket.broadcastExecutionStatus(executionId.toString(), {
              status: 'FAILED',
              error: { message: error.message, code: recoveryResult.classification }
            });
            return;
          }
        }
      }

      // Save outputs to variable context
      contextMemory[node.id] = output;
      // Key memory by node name/label too for developer convenience
      const alias = node.data.label.replace(/\s+/g, '_').toLowerCase();
      if (!orderedNodes.some(other => other.id === alias)) contextMemory[alias] = output;
      // Standard input variable matching for sequential runs
      contextMemory['input'] = output;

      await saveMemory(executionId, execution.workflow, node.id, output);
    }

    // Complete pipeline execution run
    const finalExec = await Execution.findById(executionId);
    if (!finalExec) return;
    if (finalExec.status === 'RUNNING' || finalExec.status === 'RETRYING') {
      const duration = Date.now() - startTime;

      finalExec.status = 'COMPLETED';
      finalExec.duration = duration;
      finalExec.output = contextMemory;
      await finalExec.save();

      // Create success notification record
      if (ownerId) {
        await Notification.create({
          owner: ownerId,
          workflow: execution.workflow,
          execution: executionId,
          type: 'success',
          title: 'Workflow Run Completed',
          message: `Workflow "${workflowName}" completed successfully in ${duration}ms.`
        });
      }

      await logAgentEvent({
        executionId,
        workflowId: execution.workflow,
        agent: 'monitoring',
        level: 'success',
        message: `Workflow run completed successfully. Total duration: ${duration}ms.`,
      });

      socket.broadcastExecutionStatus(executionId.toString(), { status: 'COMPLETED', duration, output: contextMemory });
    }
  } catch (cause) {
    const err = asError(cause);
    console.error('Fatal orchestrator unhandled crash:', err);
    const crashExec = await Execution.findById(executionId);
    if (crashExec && !['CANCELLED', 'PAUSED', 'COMPLETED'].includes(crashExec.status)) {
      await logAgentEvent({ executionId, workflowId: execution.workflow, agent: 'monitoring', level: 'error', message: err.message });
      crashExec.status = 'FAILED';
      crashExec.error = { message: err.message, stack: err.stack, code: 'CRITICAL_CRASH' };
      await crashExec.save();
      socket.broadcastExecutionStatus(executionId.toString(), { status: 'FAILED', error: { message: err.message, code: 'CRITICAL_CRASH' } });
    }
  }
};

export { runOrchestrator };
