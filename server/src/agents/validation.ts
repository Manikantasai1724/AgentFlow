import type { AgentRun, NodeOutput, WorkflowNode } from '../types';
import { logAgentEvent } from './monitoring';

// Checks if node outputs match required schemas and payload values
const validateNodeOutput = async (node: WorkflowNode, output: NodeOutput, execution: AgentRun) => {
  const { id, type, data } = node;

  await logAgentEvent({
    executionId: execution._id,
    workflowId: execution.workflow,
    nodeId: id,
    agent: 'validation',
    level: 'info',
    message: `Validating schema output properties for step "${data.label}" (${type})...`,
  });

  const errors = [];

  // Implement constraint verification matching the type catalog
  if (type === 'sentiment-classify') {
    if (!output || output.sentiment === undefined) {
      errors.push('Output payload missing required property "sentiment"');
    }
  } else if (type === 'llm-prompt') {
    if (!output || !output.text) {
      errors.push('Output payload missing required prompt "text" content');
    }
  } else if (type === 'condition-branch') {
    if (output === undefined || output.result === undefined) {
      errors.push('Conditional branch evaluation missing boolean "result" outcome');
    }
  }

  if (errors.length > 0) {
    const errorMsg = `Validation check failed: ${errors.join(', ')}`;
    await logAgentEvent({
      executionId: execution._id,
      workflowId: execution.workflow,
      nodeId: id,
      agent: 'validation',
      level: 'error',
      message: errorMsg,
      metadata: { errors }
    });
    throw new Error(errorMsg);
  }

  await logAgentEvent({
    executionId: execution._id,
    workflowId: execution.workflow,
    nodeId: id,
    agent: 'validation',
    level: 'success',
    message: `Schema properties verified successfully. Output properties conform to expectations.`,
  });

  return true;
};

export { validateNodeOutput };
