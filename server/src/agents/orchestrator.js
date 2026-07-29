const Execution = require('../models/Execution');
const AgentMemory = require('../models/AgentMemory');
const Workflow = require('../models/Workflow');
const Notification = require('../models/Notification');
const { planWorkflow } = require('./planner');
const { executeNode } = require('./execution');
const { validateNodeOutput } = require('./validation');
const { handleFailure } = require('./recovery');
const { logAgentEvent } = require('./monitoring');
const socket = require('../config/socket');

// Helper to wait/sleep
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Helper to save variables context to Mongoose DB
async function saveMemory(executionId, workflowId, key, value) {
  try {
    await AgentMemory.findOneAndUpdate(
      { execution: executionId, key },
      { workflow: workflowId, value },
      { upsert: true, new: true }
    );
  } catch (err) {
    console.error('Failed to save agent memory context:', err.message);
  }
}

// Helper to load all variables context for an execution run
async function loadMemory(executionId) {
  try {
    const memoryRecords = await AgentMemory.find({ execution: executionId });
    const memory = {};
    for (const record of memoryRecords) {
      memory[record.key] = record.value;
    }
    return memory;
  } catch (err) {
    console.error('Failed to load agent memory context:', err.message);
    return {};
  }
}

// Main execution orchestrator coordination loop
const runOrchestrator = async (executionId) => {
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
    require('langgraph');
    langGraphStatus = 'available';
  } catch (e) {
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
    execution.status = 'RUNNING';
    await execution.save();
    socket.broadcastExecutionStatus(executionId.toString(), { status: 'RUNNING' });

    // Step 1: Planner Agent establishes topological node order path
    const { orderedNodes } = await planWorkflow(execution, { _id: execution.workflow });

    // Step 2: Load variable context
    const contextMemory = await loadMemory(executionId);

    // Step 3: Run planned nodes sequentially
    for (let i = 0; i < orderedNodes.length; i++) {
      const node = orderedNodes[i];

      // Refresh execution state to intercept cancellations / pauses
      const currentExec = await Execution.findById(executionId);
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

      // If condition-branch node ran and evaluated false, skip dependent child nodes
      if (node.type !== 'default' && node.id === 'node_action_true' && contextMemory['node_logic_branch']?.result === false) {
        await logAgentEvent({
          executionId,
          workflowId: execution.workflow,
          nodeId: node.id,
          agent: 'monitoring',
          level: 'info',
          message: `Skipping node "${node.data.label}" because logic condition branch evaluated False.`,
        });
        continue;
      }
      if (node.type !== 'default' && node.id === 'node_action_false' && contextMemory['node_logic_branch']?.result === true) {
        await logAgentEvent({
          executionId,
          workflowId: execution.workflow,
          nodeId: node.id,
          agent: 'monitoring',
          level: 'info',
          message: `Skipping node "${node.data.label}" because logic condition branch evaluated True.`,
        });
        continue;
      }

      // Update current executing node
      currentExec.currentNodeId = node.id;
      await currentExec.save();
      socket.broadcastExecutionStatus(executionId.toString(), { status: 'RUNNING', currentNodeId: node.id });

      let nodeExecuted = false;
      let output = null;

      while (!nodeExecuted) {
        try {
          // Execute node
          output = await executeNode(node, currentExec, contextMemory);
          
          // Validate node output
          await validateNodeOutput(node, output, currentExec);
          
          nodeExecuted = true;
        } catch (error) {
          // Hand control to Recovery Agent
          const recoveryResult = await handleFailure(error, node, currentExec);
          
          if (recoveryResult.action === 'retry_with_backoff') {
            currentExec.status = 'RETRYING';
            currentExec.retryCount += 1;
            await currentExec.save();
            socket.broadcastExecutionStatus(executionId.toString(), { status: 'RETRYING', retryCount: currentExec.retryCount });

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
      contextMemory[node.data.label.replace(/\s+/g, '_').toLowerCase()] = output;
      // Standard input variable matching for sequential runs
      contextMemory['input'] = output;

      await saveMemory(executionId, execution.workflow, node.id, output);
    }

    // Complete pipeline execution run
    const finalExec = await Execution.findById(executionId);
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
  } catch (err) {
    console.error('Fatal orchestrator unhandled crash:', err);
    const crashExec = await Execution.findById(executionId);
    if (crashExec) {
      crashExec.status = 'FAILED';
      crashExec.error = { message: err.message, stack: err.stack, code: 'CRITICAL_CRASH' };
      await crashExec.save();
      socket.broadcastExecutionStatus(executionId.toString(), { status: 'FAILED', error: { message: err.message, code: 'CRITICAL_CRASH' } });
    }
  }
};

module.exports = { runOrchestrator };
