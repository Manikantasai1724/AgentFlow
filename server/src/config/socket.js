const { Server } = require('socket.io');
const config = require('./env');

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

  io.on('connection', (socket) => {
    console.log(`Socket.IO client connected: ${socket.id}`);

    // Listen for client subscription to a specific execution timeline
    socket.on('subscribe:execution', (executionId) => {
      console.log(`Socket ${socket.id} subscribed to execution events for: ${executionId}`);
      socket.join(`execution_${executionId}`);
    });

    // Listen for client unsubscribe events
    socket.on('unsubscribe:execution', (executionId) => {
      console.log(`Socket ${socket.id} unsubscribed from execution events for: ${executionId}`);
      socket.leave(`execution_${executionId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket.IO client disconnected: ${socket.id}`);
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
