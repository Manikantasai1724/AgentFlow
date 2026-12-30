import { asError } from './errors';
import crypto from 'crypto';
import config from '../config/env';

const algorithm = 'aes-256-gcm';

// Derive 32-byte key from configuration encryption string
const getSecretKey = () => {
  const secret = config.credentialEncryptionKey;
  return crypto.createHash('sha256').update(secret).digest();
};

// Encrypts text returning iv:encrypted hex format
const encrypt = (text: string) => {
  if (!text) return text;
  try {
    const iv = crypto.randomBytes(12);
    const key = getSecretKey();
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `v2:${iv.toString('hex')}:${cipher.getAuthTag().toString('hex')}:${encrypted}`;
  } catch (cause) {
    const err = asError(cause);
    console.error('Encryption failed:', err.message);
    throw err;
  }
};

// Decrypts text in iv:encrypted hex format back to plaintext
const decrypt = (encryptedText: string) => {
  if (!encryptedText) return encryptedText;
  try {
    const parts = encryptedText.split(':');
    if (parts[0] === 'v2' && parts.length === 4) {
      const decipher = crypto.createDecipheriv(algorithm, getSecretKey(), Buffer.from(parts[1], 'hex'));
      decipher.setAuthTag(Buffer.from(parts[2], 'hex'));
      return Buffer.concat([decipher.update(Buffer.from(parts[3], 'hex')), decipher.final()]).toString();
    }
    // Old records used an unconfigured fallback. Read only until reconnected.
    if (parts.length !== 2) throw new Error('Invalid credential format');
    const oldKey = crypto.createHash('sha256').update('fallback_default_agentflow_encryption_secret_key').digest();
    const decipher = crypto.createDecipheriv('aes-256-cbc', oldKey, Buffer.from(parts[0], 'hex'));
    return decipher.update(parts[1], 'hex', 'utf8') + decipher.final('utf8');
  } catch (cause) {
    const err = asError(cause);
    console.error('Decryption failed:', err.message);
    throw err;
  }
};

export { encrypt, decrypt };
