const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');

const { cookieName } = require('../services/sessionService');

const protect = async (req, res, next) => {
  const bearer = /^Bearer (\S+)$/.exec(req.get('Authorization') || '');
  const token = bearer?.[1] || req.cookies[cookieName];
  if (token) {
    try {
      // Verify token
      const decoded = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
      
      // Retrieve user from database (excluding password field)
      req.user = await User.findById(decoded.id);
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'User matching token not found' });
      }
      
      return next();
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }
};

// Check if user matches required roles (admin/operator)
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user ? req.user.role : 'unknown'}' is not authorized to access this resource`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
