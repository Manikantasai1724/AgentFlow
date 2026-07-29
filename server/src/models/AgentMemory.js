const mongoose = require('mongoose');

const agentMemorySchema = new mongoose.Schema(
  {
    execution: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Execution',
      required: true,
    },
    workflow: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workflow',
      required: true,
    },
    key: {
      type: String,
      required: true,
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure index exists to prevent duplicate variables per run
agentMemorySchema.index({ execution: 1, key: 1 }, { unique: true });

module.exports = mongoose.model('AgentMemory', agentMemorySchema);
