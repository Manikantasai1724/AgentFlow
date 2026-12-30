import type { WorkflowRecord } from '../types';
import mongoose from 'mongoose';

const workflowSchema = new mongoose.Schema<WorkflowRecord>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'paused', 'archived'],
      default: 'draft',
    },
    trigger: {
      type: {
        type: String,
        default: 'manual', // manual, webhook, timer
      },
      config: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
      },
    },
    // Empty schema arrays preserve React Flow metadata without adding subdocument IDs.
    nodes: {
      type: [],
      default: [],
    },
    edges: {
      type: [],
      default: [],
    },
    version: {
      type: Number,
      default: 1,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true, // provides lifecycle management timestamps
  }
);

export default mongoose.model('Workflow', workflowSchema);
