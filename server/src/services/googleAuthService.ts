import type { Request } from 'express';
import { duplicateKey } from '../utils/errors';
import { randomBytes, createHash } from 'node:crypto';
import { CodeChallengeMethod, OAuth2Client } from 'google-auth-library';
import { isEmail } from 'validator';
import config from '../config/env';
import GoogleLogin from '../models/GoogleLogin';
import User from '../models/User';

const lifetime = 10 * 60 * 1000;
const random = () => randomBytes(32).toString('base64url');
const key = (state: string, binder: string) => createHash('sha256').update(state + '.' + binder).digest('hex');

class LoginError extends Error {}

function googleClient() {
  const { googleClientId, googleClientSecret, googleRedirectUri, jwtSecret } = config;
  if (!googleClientId || !googleClientSecret || !googleRedirectUri ||
      jwtSecret === 'fallback_jwt_secret_key_change_me' || jwtSecret.length < 32) {
    throw new LoginError('unavailable');
  }
  let url;
  try {
    url = new URL(googleRedirectUri);
  } catch {
    throw new LoginError('unavailable');
  }
  const local = process.env.NODE_ENV !== 'production' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) && url.protocol === 'http:';
  if ((!local && url.protocol !== 'https:') ||
      googleRedirectUri !== url.origin + '/api/auth/google/callback') {
    throw new LoginError('unavailable');
  }
  return new OAuth2Client(googleClientId, googleClientSecret, googleRedirectUri);
}

async function begin(page: 'login' | 'register') {
  const client = googleClient();
  const state = random();
  const nonce = random();
  const binder = random();
  const { codeVerifier, codeChallenge } = await client.generateCodeVerifierAsync();
  await GoogleLogin.create({
    _id: key(state, binder), nonce, verifier: codeVerifier, page,
    expiresAt: new Date(Date.now() + lifetime),
  });
  const url = client.generateAuthUrl({
    scope: ['openid', 'email', 'profile'],
    state, nonce, code_challenge: codeChallenge, code_challenge_method: CodeChallengeMethod.S256,
  });
  return { binder, url };
}

async function consume(state: unknown, binder: unknown) {
  if (typeof state !== 'string' || typeof binder !== 'string' || ![state, binder].every(value => /^[\w-]{43}$/.test(value))) {
    throw new LoginError('expired');
  }
  const login = await GoogleLogin.findOneAndDelete({
    _id: key(state, binder), expiresAt: { $gt: new Date() },
  });
  if (!login) throw new LoginError('expired');
  return login;
}

async function authenticate(query: Request['query'], login: Awaited<ReturnType<typeof consume>>) {
  if (query.error === 'access_denied') throw new LoginError('denied');
  if (query.error !== undefined || typeof query.code !== 'string' || !query.code ||
      (query.iss !== undefined && query.iss !== 'https://accounts.google.com')) {
    throw new LoginError('failed');
  }
  const client = googleClient();
  const { tokens } = await client.getToken({
    code: query.code, codeVerifier: login.verifier, redirect_uri: config.googleRedirectUri,
  });
  if (!tokens.id_token) throw new LoginError('failed');
  const ticket = await client.verifyIdToken({
    idToken: tokens.id_token, audience: config.googleClientId,
  });
  const claims = ticket.getPayload();
  if (!claims || !('nonce' in claims) || claims.nonce !== login.nonce || !Number.isFinite(claims.exp) || claims.exp <= Date.now() / 1000 ||
      (claims.azp && claims.azp !== config.googleClientId) ||
      typeof claims.sub !== 'string' || !claims.sub || claims.sub.length > 255) {
    throw new LoginError('failed');
  }
  if (claims.email_verified !== true || typeof claims.email !== 'string' || !isEmail(claims.email)) {
    throw new LoginError('unverified');
  }
  const email = claims.email.trim().toLowerCase();
  const googleSub = claims.sub;
  const lastLogin = new Date();
  // Only the Google subject identifies an existing account. A matching local
  // email alone doesn't prove the owner of the password account is this person.
  const returning = await User.findOneAndUpdate({ googleSub }, { lastLogin }, { new: true });
  if (returning) return returning;
  const name = typeof claims.name === 'string' && claims.name.trim() || email.split('@')[0];
  try {
    return await User.create({ googleSub, email, name, lastLogin });
  } catch (err) {
    if (!duplicateKey(err)) throw err;
    const concurrent = await User.findOne({ googleSub });
    if (concurrent) return concurrent;
    throw new LoginError('conflict');
  }
}

export { begin, consume, authenticate, LoginError, lifetime };
