import express from 'express';
import { body } from 'express-validator';
import { register, login, getMe, logout, getSettings, updateSettings } from '../controllers/authController';
import { protect } from '../middleware/auth';
import validate from '../middleware/validate';

import * as google from '../controllers/googleAuthController';
import { cookieName, options } from '../services/sessionService';
const router = express.Router();

router.get('/google', google.start);
router.get('/google/callback', google.callback);
router.post('/logout', logout);
router.get('/settings', protect, getSettings);
router.put('/settings', protect, updateSettings);
router.get('/session', (req, res, next) => {
  // A fresh Google session takes priority over a pre-upgrade localStorage JWT.
  if (req.cookies[cookieName]) delete req.headers.authorization;
  else if (!req.get('Authorization')) return res.sendStatus(204);
  next();
}, protect, (req, res, next) => {
  const authorization = req.get('Authorization');
  if (authorization && req.get('X-AgentFlow-Session') === 'cookie') {
    res.cookie(cookieName, authorization.slice(7), options);
  }
  next();
}, getMe);

// Route for operator / administrator registration
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').trim().isEmail().withMessage('Please provide a valid email address'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long'),
    body('role')
      .optional()
      .isIn(['operator'])
      .withMessage('Role must be either admin or operator'),
  ],
  validate,
  register
);

// Route for authentication / logging in
router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Please provide a valid email address'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);

// Route to fetch profile details of current session user
router.get('/me', protect, getMe);

export default router;
