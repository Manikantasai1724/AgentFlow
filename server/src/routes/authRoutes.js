const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe, logout, getSettings, updateSettings } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const google = require('../controllers/googleAuthController');
const { cookieName, options } = require('../services/sessionService');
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
  if (req.get('Authorization') && req.get('X-AgentFlow-Session') === 'cookie') {
    res.cookie(cookieName, req.get('Authorization').slice(7), options);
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

module.exports = router;
