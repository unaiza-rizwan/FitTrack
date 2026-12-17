const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', '..', 'logs');
const enabled = process.env.NODE_ENV !== 'test';
if (enabled) fs.mkdirSync(dir, { recursive: true });

const streams = {};
function stream(name) {
  if (!streams[name]) streams[name] = fs.createWriteStream(path.join(dir, name), { flags: 'a' });
  return streams[name];
}

function write(level, message, meta = {}) {
  if (!enabled) return;
  const line = JSON.stringify({ time: new Date().toISOString(), level, message, ...meta });
  stream('app.log').write(line + '\n');
  if (level === 'error') stream('error.log').write(line + '\n');
  const out = level === 'error' ? console.error : console.log;
  out(`[${level}] ${message}`, Object.keys(meta).length ? meta : '');
}

module.exports = {
  info: (m, meta) => write('info', m, meta),
  warn: (m, meta) => write('warn', m, meta),
  error: (m, meta) => write('error', m, meta),
  accessStream: () => (enabled ? stream('access.log') : undefined),
};
