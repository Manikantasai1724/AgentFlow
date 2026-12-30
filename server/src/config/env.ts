import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
const serverRoot = path.resolve(__dirname, '../..');
const root = path.basename(serverRoot) === 'dist' ? path.dirname(serverRoot) : serverRoot;
dotenv.config({ path: path.join(root, '.env') });

const client = new URL(process.env.CLIENT_URL || 'http://localhost:3000');
if (client.username || client.password || client.pathname !== '/' || client.search || client.hash ||
    !(client.protocol === 'https:' || (client.protocol === 'http:' && process.env.NODE_ENV !== 'production' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(client.hostname)))) {
  throw new Error('CLIENT_URL must be an HTTPS origin or a local development origin');
}

const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  mongoUri: process.env.MONGO_URI || '',
  redisUrl: process.env.REDIS_URL || '',
  jwtSecret: process.env.JWT_SECRET || 'fallback_jwt_secret_key_change_me',
  credentialEncryptionKey: process.env.CREDENTIAL_ENCRYPTION_KEY || '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
  clientUrl: client.origin,
  googleClientId: process.env.GOOGLE_CLIENT_ID?.trim(),
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET?.trim(),
  googleRedirectUri: process.env.GOOGLE_REDIRECT_URI?.trim(),
  openrouterApiKey: process.env.OPENROUTER_API_KEY || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
};

// Basic check for production warnings
if (process.env.NODE_ENV === 'production') {
  if (config.jwtSecret === 'fallback_jwt_secret_key_change_me') {
    console.warn('WARNING: Running in production with a fallback JWT secret!');
  }
  if (config.credentialEncryptionKey === '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef') {
    console.warn('WARNING: Running in production with a default credential encryption key!');
  }
}

export default config;
