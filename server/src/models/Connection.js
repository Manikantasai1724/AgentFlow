const mongoose = require('mongoose');
const { encrypt, decrypt } = require('../utils/encryption');

const connectionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    provider: {
      type: String,
      enum: ['gmail', 'sheets', 'slack', 'discord'],
      required: true,
    },
    accessToken: {
      type: String,
      required: true,
      get: decrypt,
      set: encrypt,
    },
    refreshToken: {
      type: String,
      get: decrypt,
      set: encrypt,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // default 30 days
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true },
  }
);

// Unique provider account configuration per user
connectionSchema.index({ user: 1, provider: 1 }, { unique: true });

module.exports = mongoose.model('Connection', connectionSchema);
