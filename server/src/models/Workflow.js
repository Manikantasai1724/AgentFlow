const mongoose = require('mongoose');

const workflowSchema = new mongoose.Schema(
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
    // Array of React Flow node elements: { id, type, position: { x, y }, data: { label, config } }
    nodes: {
      type: Array,
      default: [],
    },
    // Array of React Flow edge elements: { id, source, target, animated }
    edges: {
      type: Array,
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

module.exports = mongoose.model('Workflow', workflowSchema);
