import { setServers } from 'node:dns';
import http from 'http';
import app from './src/app';
import config from './src/config/env';
import { connectDB, disconnectDB } from './src/config/db';
import { initSocket } from './src/config/socket';
import { initQueue } from './src/services/queueService';

const server = http.createServer(app);

// Initialize Socket.IO connection handling
initSocket(server);

// Spin up backend services
async function startServer() {
  if (process.env.DNS_SERVERS?.trim()) {
    setServers(process.env.DNS_SERVERS.split(',').map(value => value.trim()));
  }
  console.log('Connecting to database...');
  await connectDB();

  // Initialize BullMQ background execution queue
  initQueue();

  server.listen(config.port, () => {
    console.log(`=================================================`);
    console.log(` Agent Flow Server running on port ${config.port}`);
    console.log(` Client Origin URL: ${config.clientUrl}`);
    console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`=================================================`);
  });
}

// Graceful shutdown listener
const shutdown = async (signal: NodeJS.Signals) => {
  console.log(`Received ${signal}. Starting graceful shutdown...`);

  server.close(async () => {
    console.log('HTTP server closed.');
    try {
      await disconnectDB();
      console.log('Database connections disconnected successfully.');
      process.exit(0);
    } catch (err) {
      console.error('Error during database disconnection:', err);
      process.exit(1);
    }
  });

  // Force close after 10s timeout
  setTimeout(() => {
    console.error('Graceful shutdown timeout exceeded, forcing exit.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Start server
startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
