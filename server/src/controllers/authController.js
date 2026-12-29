const config = require('../config/env');
const User = require('../models/User');
const { createSession, clearSession } = require('../services/sessionService');

exports.logout = (req, res) => {
  clearSession(res);
  res.sendStatus(204);
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User with this email is already registered' });
    }

    // Create user. Pre-save mongoose hooks will hash the password.
    const user = await User.create({
      name,
      email,
      password,
      role: 'operator',
    });

    // Track active login timestamp
    user.lastLogin = new Date();
    await user.save();
    const token = createSession(res, user, req.get('X-AgentFlow-Session') === 'cookie');

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        lastLogin: user.lastLogin,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'This email is already registered.' });
    }
    next(err);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Locate user and explicitly select password field
    const user = await User.findOne({ email }).select('+password');
    if (!user?.password) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Verify hashed password match
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Track active login timestamp
    user.lastLogin = new Date();
    await user.save();
    const token = createSession(res, user, req.get('X-AgentFlow-Session') === 'cookie');

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        lastLogin: user.lastLogin,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private (requires protect middleware)
exports.getMe = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        lastLogin: req.user.lastLogin,
      },
    });
  } catch (err) {
    next(err);
  }
};

function settings(user) {
  const status = value => value ? 'Configured' : 'Missing';
  return {
    name: user.name, notifications: user.notifications,
    providers: {
      openrouter: status(config.openrouterApiKey),
      gemini: status(config.geminiApiKey),
      encryptionKey: status(process.env.CREDENTIAL_ENCRYPTION_KEY),
    },
  };
}

exports.getSettings = (req, res) => res.json(settings(req.user));

exports.updateSettings = async (req, res, next) => {
  try {
    const { name, notifications } = req.body;
    const keys = ['success', 'failure', 'warning'];
    if (typeof name !== 'string' || !name.trim() || name.length > 120 ||
        !keys.every(key => typeof notifications?.[key] === 'boolean')) {
      return res.status(400).json({ message: 'Enter a name and valid notification preferences.' });
    }
    req.user.name = name.trim();
    for (const key of keys) req.user.notifications[key] = notifications[key];
    await req.user.save();
    res.json(settings(req.user));
  } catch (err) { next(err); }
};
