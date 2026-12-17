/**
 * Automated backup: exports every collection to JSON under backups/<date>/ and prunes old backups.
 * Runs nightly from services/jobs.js, or manually with `npm run backup`.
 * For production also use your database provider's snapshots (Atlas) or mongodump.
 */
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const env = require('../config/env');
const logger = require('../utils/logger');

const ROOT = path.join(__dirname, '..', '..', 'backups');

async function backup() {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const dir = path.join(ROOT, stamp);
  fs.mkdirSync(dir, { recursive: true });
  const collections = await mongoose.connection.db.listCollections().toArray();
  for (const { name } of collections) {
    const docs = await mongoose.connection.db.collection(name).find({}).toArray();
    fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(docs));
  }
  // prune
  const limit = Date.now() - env.BACKUP_RETENTION_DAYS * 86400000;
  fs.readdirSync(ROOT).forEach((d) => {
    const p = path.join(ROOT, d);
    if (fs.statSync(p).isDirectory() && fs.statSync(p).mtimeMs < limit) fs.rmSync(p, { recursive: true, force: true });
  });
  logger.info('Backup finished', { dir, collections: collections.length });
  return dir;
}

module.exports = { backup };

if (require.main === module) {
  mongoose
    .connect(env.MONGO_URI)
    .then(backup)
    .then((d) => { console.log('Backup written to', d); return mongoose.disconnect(); })
    .catch((e) => { console.error(e); process.exit(1); });
}
