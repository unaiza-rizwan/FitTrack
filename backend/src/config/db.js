const mongoose = require('mongoose');
const env = require('./env');
const logger = require('../utils/logger');

mongoose.set('strictQuery', true);

async function connectDB(uri = env.MONGO_URI) {
  await mongoose.connect(uri, { maxPoolSize: 50, serverSelectionTimeoutMS: 8000 });
  logger.info('MongoDB connected', { host: mongoose.connection.host, db: mongoose.connection.name });
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => logger.info('MongoDB reconnected'));
  return mongoose.connection;
}

module.exports = { connectDB };
