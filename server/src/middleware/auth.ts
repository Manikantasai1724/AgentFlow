import type { AuthenticatedHandler } from '../types';
import type { UserRecord } from '../models/User';
import jwt from 'jsonwebtoken';
import config from '../config/env';
import User from '../models/User';

import { cookieName } from '../services/sessionService';

const protect: AuthenticatedHandler = async (req, res, next) => {
  const bearer = /^Bearer (\S+)$/.exec(req.get('Authorization') || '');
  const token: unknown = bearer?.[1] || req.cookies[cookieName];
  if (typeof token === 'string' && token) {
    try {
      // Verify token
      const decoded = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });

      if (typeof decoded === 'string' || typeof decoded.id !== 'string') {
        return res.status(401).json({ success: false, message: 'Invalid session' });
      }

      // Retrieve user from database (excluding password field)
      const user = await User.findById(decoded.id);
      if (!user) {
        return res.status(401).json({ success: false, message: 'User matching token not found' });
      }

      res.locals.user = user;
      return next();
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  return res.status(401).json({ success: false, message: 'Not authorized, no token' });
};

// Check if user matches required roles (admin/operator)
const authorize = (...roles: UserRecord['role'][]): AuthenticatedHandler => {
  return (req, res, next) => {
    if (!res.locals.user || !roles.includes(res.locals.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${res.locals.user ? res.locals.user.role : 'unknown'}' is not authorized to access this resource`,
      });
    }
    next();
  };
};

export { protect, authorize };
