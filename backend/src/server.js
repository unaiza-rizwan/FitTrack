const mongoose = require('mongoose');
const env = require('./config/env');
const { connectDB } = require('./config/db');
const logger = require('./utils/logger');
const app = require('./app');
const { startJobs } = require('./services/jobs');

async function main() {
  await connectDB();
  const server = app.listen(env.PORT, () => logger.info(`FitTrack API listening on http://localhost:${env.PORT}`, { env: env.NODE_ENV }));

  // Stateless API (JWT): run several instances behind a load balancer. Enable jobs on ONE instance (ENABLE_JOBS=true).
  if (env.ENABLE_JOBS) startJobs();

  const shutdown = (signal) => {
    logger.info(`${signal} received, shutting down`);
    server.close(async () => { await mongoose.disconnect(); process.exit(0); });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

process.on('unhandledRejection', (e) => logger.error('Unhandled rejection', { error: String(e && e.stack ? e.stack : e) }));

main().catch((e) => {
  logger.error('Failed to start server', { error: e.message });
  console.error('\nCould not start the server. Is MongoDB running? Check MONGO_URI in backend/.env\n');
  process.exit(1);
});
