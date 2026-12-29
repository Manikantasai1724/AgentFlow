const jwt = require('jsonwebtoken');
const config = require('../config/env');

const secure = process.env.NODE_ENV === 'production' || config.clientUrl.startsWith('https:');
const cookieName = secure ? '__Host-agentflow' : 'agentflow';
const options = { httpOnly: true, secure, sameSite: 'lax', path: '/' };

function createSession(res, user, browser = true) {
  const token = jwt.sign({ id: user.id }, config.jwtSecret, { expiresIn: '30d' });
  if (!browser) return token; // Existing bearer API clients
  res.cookie(cookieName, token, { ...options, maxAge: 30 * 86400000 });
}

function clearSession(res) {
  res.clearCookie(cookieName, options);
}

module.exports = { createSession, clearSession, cookieName, options };
