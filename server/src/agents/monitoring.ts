import { asError } from '../utils/errors';
import type { AgentEvent } from '../types';
import ExecutionLog from '../models/ExecutionLog';
import * as socket from '../config/socket';

// Logs agent execution logs to Mongoose DB and streams to Socket.IO clients
const logAgentEvent = async ({ executionId, workflowId, nodeId, agent, level, message, metadata = {} }: AgentEvent) => {
  try {
    const log = await ExecutionLog.create({
      execution: executionId,
      workflow: workflowId,
      nodeId,
      agent,
      level,
      message,
      metadata,
    });

    // Console logs for server monitoring
    console.log(`[AGENT:${agent.toUpperCase()}] [${level.toUpperCase()}] ${message}`);

    // Stream live timeline update to the browser client via Socket.IO
    socket.broadcastExecutionLog(executionId.toString(), {
      _id: log._id,
      nodeId,
      agent,
      level,
      message,
      metadata,
      createdAt: log.createdAt,
    });

    return log;
  } catch (cause) {
    const err = asError(cause);
    console.error('Error writing agent execution event log:', err.message);
  }
};

export { logAgentEvent };
