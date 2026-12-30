import { randomBytes } from 'node:crypto';

// Load before importing the app. Each test file runs in an isolated process.
export const origin = 'http://localhost:3000';
export const redirect = 'http://localhost:5000/api/auth/google/callback';

Object.assign(process.env, {
  NODE_ENV: 'test',
  JWT_SECRET: randomBytes(32).toString('hex'),
  CREDENTIAL_ENCRYPTION_KEY: randomBytes(32).toString('hex'),
  CLIENT_URL: origin,
  GOOGLE_CLIENT_ID: 'test.apps.googleusercontent.com',
  GOOGLE_CLIENT_SECRET: 'test-only',
  GOOGLE_REDIRECT_URI: redirect,
  MONGO_URI: '',
  REDIS_URL: '',
  OPENROUTER_API_KEY: '',
  GEMINI_API_KEY: '',
  SLACK_WEBHOOK_URL: '',
  DISCORD_WEBHOOK_URL: '',
});
