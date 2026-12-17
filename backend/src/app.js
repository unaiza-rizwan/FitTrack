const path = require('path');
const crypto = require('crypto');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const mongoose = require('mongoose');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');

const env = require('./config/env');
const logger = require('./utils/logger');
const metrics = require('./utils/metrics');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

// request id + timing (Logging & monitoring)
app.use((req, res, next) => {
  req.id = crypto.randomBytes(6).toString('hex');
  const start = process.hrtime.bigint();
  const origWriteHead = res.writeHead;
  res.writeHead = function writeHead(...args) {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    if (!res.headersSent) { res.setHeader('X-Response-Time', `${ms.toFixed(1)}ms`); res.setHeader('X-Request-Id', req.id); }
    return origWriteHead.apply(this, args);
  };
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    metrics.record(ms, res.statusCode);
    if (ms > 1500) logger.warn('Slow request', { method: req.method, url: req.originalUrl, ms: Math.round(ms), requestId: req.id });
  });
  next();
});

// Transport security: redirect to https when behind a TLS terminating proxy
if (env.ENFORCE_HTTPS) {
  app.use((req, res, next) => (req.secure ? next() : res.redirect(301, `https://${req.headers.host}${req.originalUrl}`)));
}

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, hsts: env.isProd ? undefined : false }));
app.use(cors({
  origin: env.CLIENT_URL.split(',').map((s) => s.trim()),
  credentials: true,
  exposedHeaders: ['Content-Disposition', 'X-Response-Time', 'X-Request-Id'],
}));
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(mongoSanitize());
if (!env.isTest) {
  app.use(morgan('combined', { stream: logger.accessStream() }));
  if (!env.isProd) app.use(morgan('dev'));
}

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads'), { maxAge: '7d', index: false }));

// Rate limiting
const limiter = (windowMs, max, message) =>
  rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, skip: () => env.isTest, message: { success: false, message } });
app.use('/api', limiter(60 * 1000, 300, 'Too many requests. Please slow down.'));
app.use('/api/auth/login', limiter(15 * 60 * 1000, 20, 'Too many login attempts. Try again in a few minutes.'));
app.use('/api/auth/register', limiter(60 * 60 * 1000, 20, 'Too many sign ups from this network. Try again later.'));
app.use(['/api/auth/forgot-password', '/api/auth/resend-code'], limiter(60 * 60 * 1000, 12, 'Too many email requests. Try again in an hour.'));
app.use(['/api/auth/verify-email', '/api/auth/reset-password'], limiter(15 * 60 * 1000, 25, 'Too many attempts. Try again in a few minutes.'));

app.get('/api/health', (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({
    status: dbUp ? 'ok' : 'degraded',
    database: dbUp ? 'connected' : 'disconnected',
    memoryMb: Math.round(process.memoryUsage().rss / 1048576),
    ...metrics.snapshot(),
  });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/workouts', require('./routes/workouts'));
app.use('/api/nutrition', require('./routes/nutrition'));
app.use('/api/progress', require('./routes/progress'));
app.use('/api/goals', require('./routes/goals'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/reminders', require('./routes/reminders'));
app.use('/api/search', require('./routes/search'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/forum', require('./routes/forum'));
app.use('/api/support', require('./routes/support'));

// Optional: serve the built React app from this server (npm run build in frontend/, then SERVE_CLIENT=true)
if (env.SERVE_CLIENT) {
  const dist = path.join(__dirname, '..', '..', 'frontend', 'dist');
  app.use(express.static(dist, { maxAge: '1h' }));
  app.get(/^\/(?!api\/|uploads\/).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
