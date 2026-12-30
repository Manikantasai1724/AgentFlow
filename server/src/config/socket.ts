import type { Server as HttpServer } from 'node:http';
import type { Request } from 'express';
import type { AgentEvent, ExecutionStatus, Id, ExecutionMemory } from '../types';
import { Server } from 'socket.io';
import config from './env';

import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import { cookieName } from '../services/sessionService';
import Execution from '../models/Execution';
import Workflow from '../models/Workflow';

interface ClientEvents {
  'subscribe:execution': (id: string, ack?: (authorized: boolean) => void) => void;
  'unsubscribe:execution': (id: string) => void;
}

type LogPayload = Omit<AgentEvent, 'executionId' | 'workflowId'> & { _id: Id; createdAt: Date };
interface StatusPayload {
  status: ExecutionStatus;
  currentNodeId?: string;
  retryCount?: number;
  duration?: number;
  error?: { code: string; message: string };
  output?: ExecutionMemory;
}

interface ServerEvents {
  execution_log: (payload: LogPayload) => void;
  execution_status: (payload: StatusPayload) => void;
}

type ExecutionSocket = Server<ClientEvents, ServerEvents, object, { user: string; expiresAt: number }>;
let io: ExecutionSocket | undefined;

// Initialize Socket.IO server instance
const initSocket = (server: HttpServer) => {
  io = new Server<ClientEvents, ServerEvents, object, { user: string; expiresAt: number }>(server, {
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
      const token: unknown = (socket.request as Request).cookies[cookieName] || socket.handshake.auth.token;
      if (typeof token !== 'string') throw new Error();
      const claims = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
      if (typeof claims === 'string' || typeof claims.id !== 'string' || !claims.exp) throw new Error();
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
const broadcastExecutionLog = (executionId: string, eventPayload: LogPayload) => {
  if (io) {
    io.to(`execution_${executionId}`).emit('execution_log', eventPayload);
  }
};

const broadcastExecutionStatus = (executionId: string, statusPayload: StatusPayload) => {
  if (io) {
    io.to(`execution_${executionId}`).emit('execution_status', statusPayload);
  }
};

export {
  initSocket,
  getIO,
  broadcastExecutionLog,
  broadcastExecutionStatus,
};
