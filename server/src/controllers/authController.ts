import type { UserDocument, UserRecord } from '../models/User';
import { duplicateKey } from '../utils/errors';
import type { AuthenticatedHandler } from '../types';
import type { RequestHandler } from 'express';
import config from '../config/env';
import User from '../models/User';
import { createSession, clearSession } from '../services/sessionService';

type Credentials = { email: string; password: string };
type AccountHandler<Body> = RequestHandler<Record<string, string>, unknown, Body>;

export const logout: RequestHandler = (req, res) => {
  clearSession(res);
  res.sendStatus(204);
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register: AccountHandler<Credentials & { name: string }> = async (req, res, next) => {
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
    if (duplicateKey(err)) {
      return res.status(409).json({ success: false, message: 'This email is already registered.' });
    }
    next(err);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const login: AccountHandler<Credentials> = async (req, res, next) => {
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
export const getMe: AuthenticatedHandler = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      user: {
        id: res.locals.user._id,
        name: res.locals.user.name,
        email: res.locals.user.email,
        role: res.locals.user.role,
        lastLogin: res.locals.user.lastLogin,
      },
    });
  } catch (err) {
    next(err);
  }
};

function settings(user: UserDocument) {
  const status = (value?: string) => value ? 'Configured' : 'Missing';
  return {
    name: user.name, notifications: user.notifications,
    providers: {
      openrouter: status(config.openrouterApiKey),
      gemini: status(config.geminiApiKey),
      encryptionKey: status(process.env.CREDENTIAL_ENCRYPTION_KEY),
    },
  };
}

export const getSettings: AuthenticatedHandler = (req, res) => res.json(settings(res.locals.user));

export const updateSettings: AuthenticatedHandler<Pick<UserRecord, 'name' | 'notifications'>> = async (req, res, next) => {
  try {
    const { name, notifications } = req.body;
    const keys = ['success', 'failure', 'warning'] as const;
    if (typeof name !== 'string' || !name.trim() || name.length > 120 ||
        !keys.every(key => typeof notifications?.[key] === 'boolean')) {
      return res.status(400).json({ message: 'Enter a name and valid notification preferences.' });
    }
    res.locals.user.name = name.trim();
    for (const key of keys) res.locals.user.notifications[key] = notifications[key];
    await res.locals.user.save();
    res.json(settings(res.locals.user));
  } catch (err) { next(err); }
};
