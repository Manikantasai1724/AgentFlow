const mongoose = require('mongoose');

// A callback must present both the state and the initiating browser's secret.
// MongoDB removes abandoned requests. Completion checks expiry independently.
const schema = new mongoose.Schema({
  _id: String,
  nonce: { type: String, required: true },
  verifier: { type: String, required: true },
  page: { type: String, enum: ['login', 'register'], required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

module.exports = mongoose.model('GoogleLogin', schema);
