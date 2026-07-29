const { Queue, Worker } = require('bullmq');
const IORedis = require('ioredis');
const config = require('../config/env');
const { runOrchestrator } = require('../agents/orchestrator');

let executionQueue = null;
let executionWorker = null;
let isRedisAvailable = false;

const REDIS_URL = config.redisUrl || 'redis://127.0.0.1:6379';

// Initialize BullMQ queue & worker (gracefully degrading to memory fallback if Redis offline)
const initQueue = () => {
  console.log('[QUEUE] Initializing background execution queue...');
  
  try {
    const connection = new IORedis(REDIS_URL, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      connectTimeout: 3000, // 3s connect timeout
    });

    connection.on('error', (err) => {
      if (isRedisAvailable) {
        console.warn(`[QUEUE] Redis offline: ${err.message}. Falling back to local in-memory async scheduling.`);
        isRedisAvailable = false;
      }
    });

    connection.on('connect', () => {
      console.log('[QUEUE] Connected to Redis. BullMQ background queues are active.');
      isRedisAvailable = true;
    });

    // Configure BullMQ Queue
    executionQueue = new Queue('workflow-executions', { connection });

    // Configure BullMQ Worker
    executionWorker = new Worker('workflow-executions', async (job) => {
      const { executionId } = job.data;
      console.log(`[WORKER] Running background execution job for Run ID: ${executionId}`);
      await runOrchestrator(executionId);
    }, {
      connection,
      concurrency: 5 // Process up to 5 runs in parallel
    });

  } catch (err) {
    console.warn(`[QUEUE] BullMQ setup failed: ${err.message}. Gracefully degraded to direct memory execution.`);
    isRedisAvailable = false;
  }
};

// Adds a workflow execution run to the queue, or falls back to direct async running
const enqueueExecution = async (executionId) => {
  if (isRedisAvailable && executionQueue) {
    try {
      console.log(`[QUEUE] Pushing execution run ${executionId} to BullMQ queue...`);
      await executionQueue.add(`run_${executionId}`, { executionId });
      return;
    } catch (err) {
      console.warn(`[QUEUE] BullMQ push failed: ${err.message}. Triggering in-memory fallback...`);
    }
  }

  // Memory fallback running asynchronously to keep event loops active
  console.log(`[QUEUE] Redis offline. Triggering resilient in-memory direct execution for Run ID: ${executionId}`);
  runOrchestrator(executionId).catch((err) => {
    console.error('[QUEUE] Direct memory orchestrator error:', err.message);
  });
};

module.exports = {
  initQueue,
  enqueueExecution
};
