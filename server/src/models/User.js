const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: function () { return !this.googleSub; },
      select: false, // ensures password is not returned in queries by default
    },
    googleSub: {
      type: String,
      unique: true,
      sparse: true,
      immutable: true,
    },
    role: {
      type: String,
      enum: ['admin', 'operator'],
      default: 'operator',
    },
    notifications: {
      success: { type: Boolean, default: true },
      failure: { type: Boolean, default: true },
      warning: { type: Boolean, default: true },
    },
    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true, // provides createdAt/updatedAt account activity timestamps
  }
);

// Hash password before saving with bcrypt cost 12
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Password match verification helper
userSchema.methods.comparePassword = async function (candidatePassword) {
  // Since password field has select: false, this.password might not be loaded in standard queries.
  // We assume the password was selected when comparePassword is called, or standard fetch selected it.
  if (!this.password) {
    throw new Error('Password field must be explicitly selected to run comparison');
  }
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
