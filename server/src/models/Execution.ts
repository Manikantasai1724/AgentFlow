import type { ExecutionRecord } from '../types';
import mongoose from 'mongoose';

const executionSchema = new mongoose.Schema<ExecutionRecord>(
  {
    workflow: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workflow',
      required: true,
    },
    status: {
      type: String,
      enum: ['PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'RETRYING', 'PAUSED', 'CANCELLED'],
      default: 'PENDING',
    },
    // Immutable snapshot storage of workflow nodes and edges at execution start time
    snapshot: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    currentNodeId: {
      type: String,
      default: null,
    },
    input: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    output: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    error: {
      message: { type: String, default: null },
      stack: { type: String, default: null },
      code: { type: String, default: null },
    },
    duration: {
      type: Number, // execution duration in milliseconds
      default: 0,
    },
    retryCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Execution', executionSchema);
