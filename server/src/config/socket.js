const { Server } = require('socket.io');
const config = require('./env');

const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const { cookieName } = require('../services/sessionService');
const Execution = require('../models/Execution');
const Workflow = require('../models/Workflow');

let io;

// Initialize Socket.IO server instance
const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: config.clientUrl,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.engine.use(cookieParser());
  io.use((socket, next) => {
    try {
      const { origin } = socket.handshake.headers;
      if (origin && origin !== config.clientUrl) throw new Error();
      const token = socket.request.cookies[cookieName] || socket.handshake.auth.token;
      const claims = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
      if (!claims.id || !claims.exp) throw new Error();
      socket.data.user = claims.id;
      socket.data.expiresAt = claims.exp * 1000;
      next();
    } catch {
      next(new Error('Sign in to view execution logs.'));
    }
  });

  io.on('connection', socket => {
    const expiry = setInterval(() => {
      if (Date.now() >= socket.data.expiresAt) socket.disconnect(true);
    }, 30000);
    socket.on('disconnect', () => clearInterval(expiry));
    socket.on('subscribe:execution', async (id, ack) => {
      const reply = typeof ack === 'function' ? ack : () => {};
      if (typeof id !== 'string' || !/^[a-f0-9]{24}$/.test(id)) return reply(false);
      try {
        const run = await Execution.findById(id).select('workflow');
        if (!run || !await Workflow.exists({ _id: run.workflow, owner: socket.data.user })) return reply(false);
        await socket.join('execution_' + id);
        reply(true);
      } catch {
        reply(false);
      }
    });
    socket.on('unsubscribe:execution', id => {
      if (typeof id === 'string') socket.leave('execution_' + id);
    });
  });
  return io;
};

// Retrieve loaded socket server instance
const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO instance has not been initialized yet');
  }
  return io;
};

// Broadcasters for agentic execution live timeline updates
const broadcastExecutionLog = (executionId, eventPayload) => {
  if (io) {
    io.to(`execution_${executionId}`).emit('execution_log', eventPayload);
  }
};

const broadcastExecutionStatus = (executionId, statusPayload) => {
  if (io) {
    io.to(`execution_${executionId}`).emit('execution_status', statusPayload);
  }
};

module.exports = {
  initSocket,
  getIO,
  broadcastExecutionLog,
  broadcastExecutionStatus,
};
