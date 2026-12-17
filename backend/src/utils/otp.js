const crypto = require('crypto');
const env = require('../config/env');

/** 6 digit one-time code */
const generate = () => String(crypto.randomInt(0, 1000000)).padStart(6, '0');

/** Codes are stored hashed and bound to the user and purpose */
const hash = (code, purpose, userId) =>
  crypto.createHmac('sha256', env.JWT_SECRET).update(`${purpose}:${userId}:${String(code).trim()}`).digest('hex');

const same = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

module.exports = { generate, hash, same };
