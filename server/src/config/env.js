const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, '../../.env') });

const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  mongoUri: process.env.MONGO_URI || '',
  redisUrl: process.env.REDIS_URL || '',
  jwtSecret: process.env.JWT_SECRET || 'fallback_jwt_secret_key_change_me',
  credentialEncryptionKey: process.env.CREDENTIAL_ENCRYPTION_KEY || '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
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

module.exports = config;
