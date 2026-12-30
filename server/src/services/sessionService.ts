import type { CookieOptions, Response } from 'express';
import type { UserDocument } from '../models/User';
import jwt from 'jsonwebtoken';
import config from '../config/env';

const secure = process.env.NODE_ENV === 'production' || config.clientUrl.startsWith('https:');
const cookieName = secure ? '__Host-agentflow' : 'agentflow';
const options: CookieOptions = { httpOnly: true, secure, sameSite: 'lax', path: '/' };

function createSession(res: Response, user: UserDocument, browser = true) {
  const token = jwt.sign({ id: user.id }, config.jwtSecret, { expiresIn: '30d' });
  if (!browser) return token; // Existing bearer API clients
  res.cookie(cookieName, token, { ...options, maxAge: 30 * 86400000 });
}

function clearSession(res: Response) {
  res.clearCookie(cookieName, options);
}

export { createSession, clearSession, cookieName, options };
