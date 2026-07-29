const crypto = require('crypto');
const config = require('../config/env');

const algorithm = 'aes-256-cbc';

// Derive 32-byte key from configuration encryption string
const getSecretKey = () => {
  const secret = config.encryptionKey || 'fallback_default_agentflow_encryption_secret_key';
  return crypto.createHash('sha256').update(secret).digest();
};

// Encrypts text returning iv:encrypted hex format
const encrypt = (text) => {
  if (!text) return text;
  try {
    const iv = crypto.randomBytes(16);
    const key = getSecretKey();
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `${iv.toString('hex')}:${encrypted}`;
  } catch (err) {
    console.error('Encryption failed:', err.message);
    throw err;
  }
};

// Decrypts text in iv:encrypted hex format back to plaintext
const decrypt = (encryptedText) => {
  if (!encryptedText) return encryptedText;
  try {
    const parts = encryptedText.split(':');
    if (parts.length !== 2) {
      return encryptedText; // not formatted, bypass
    }
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    const key = getSecretKey();
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    console.error('Decryption failed:', err.message);
    throw err;
  }
};

module.exports = { encrypt, decrypt };
