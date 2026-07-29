const ExecutionLog = require('../models/ExecutionLog');
const socket = require('../config/socket');

// Logs agent execution logs to Mongoose DB and streams to Socket.IO clients
const logAgentEvent = async ({ executionId, workflowId, nodeId, agent, level, message, metadata = {} }) => {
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
  } catch (err) {
    console.error('Error writing agent execution event log:', err.message);
  }
};

module.exports = { logAgentEvent };
