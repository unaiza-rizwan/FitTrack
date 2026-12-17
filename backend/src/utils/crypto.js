const crypto = require('crypto');
const env = require('../config/env');

// 32 byte key derived from the configured secret
const KEY = crypto.createHash('sha256').update(env.ENCRYPTION_KEY).digest();

/** AES-256-GCM encryption. Output: iv:tag:ciphertext (base64) */
function encrypt(plain) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const enc = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  return [iv.toString('base64'), cipher.getAuthTag().toString('base64'), enc.toString('base64')].join(':');
}

function decrypt(payload) {
  if (!payload) return undefined;
  const [iv, tag, data] = payload.split(':').map((p) => Buffer.from(p, 'base64'));
  const decipher = crypto.createDecipheriv('aes-256-gcm', KEY, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}

/** Deterministic keyed hash, used to look an encrypted value up (e.g. email) */
function blindIndex(value) {
  return crypto.createHmac('sha256', KEY).update(String(value).trim().toLowerCase()).digest('hex');
}

module.exports = { encrypt, decrypt, blindIndex };
