import type { AgentRun, WorkflowNode } from '../types';
import { logAgentEvent } from './monitoring';

// Intercepts execution exceptions, classifies failures, and decides recovery paths
const handleFailure = async (error: Error, node: WorkflowNode, execution: AgentRun) => {
  const { id, data } = node;

  let classification = 'TRANSIENT';
  const errMsg = error.message || '';

  // Classify failure source according to specifications
  if (errMsg.includes('Validation') || errMsg.includes('missing required property') || errMsg.includes('schema') || errMsg.includes('Validation check failed')) {
    classification = 'MISSING_FIELDS';
  } else if (errMsg.includes('credential') || errMsg.includes('token') || errMsg.includes('Unauthorized') || errMsg.includes('auth') || errMsg.includes('AUTH_EXPIRED') || errMsg.includes('INTEGRATION_NOT_CONNECTED')) {
    classification = 'AUTH_EXPIRED';
  } else if (errMsg.includes('Rate Limit') || errMsg.includes('429') || errMsg.includes('too many requests')) {
    classification = 'RATE_LIMIT';
  } else if (errMsg.includes('API') || errMsg.includes('HTTP') || errMsg.includes('fetch') || errMsg.includes('connection')) {
    classification = 'API_FAILURE';
  }

  await logAgentEvent({
    executionId: execution._id,
    workflowId: execution.workflow,
    nodeId: id,
    agent: 'recovery',
    level: 'warning',
    message: `Recovery Agent caught failure at step "${data.label}". Classified as: ${classification}. Detail: ${errMsg}`,
  });

  const maxRetries = 3;
  const currentRetries = execution.retryCount || 0;

  // Decide recovery action: retry with backoff or escalate
  if (
    (classification === 'RATE_LIMIT' || classification === 'API_FAILURE' || classification === 'TRANSIENT') &&
    currentRetries < maxRetries
  ) {
    // Exponential backoff delay calculation
    const delay = Math.pow(2, currentRetries) * 1000;

    await logAgentEvent({
      executionId: execution._id,
      workflowId: execution.workflow,
      nodeId: id,
      agent: 'recovery',
      level: 'info',
      message: `Recovery Action: RETRY_WITH_BACKOFF. Queueing retry #${currentRetries + 1} in ${delay}ms...`,
      metadata: { delay, nextRetry: currentRetries + 1 }
    });

    return {
      action: 'retry_with_backoff' as const,
      delay,
      classification,
    };
  }

  // Unrecoverable errors or maximum retry count reached $\rightarrow$ Escalate
  await logAgentEvent({
    executionId: execution._id,
    workflowId: execution.workflow,
    nodeId: id,
    agent: 'recovery',
    level: 'error',
    message: `Recovery Action: ESCALATE. Escalating control to Operator (retries: ${currentRetries}/${maxRetries}).`,
  });

  return {
    action: 'escalate' as const,
    classification,
  };
};

export { handleFailure };
