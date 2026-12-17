require('dotenv').config();

const DEV_JWT = 'dev-only-jwt-secret-change-me';
const DEV_KEY = 'dev-only-encryption-key-change-me';

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT) || 5000,
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fittrack',
  JWT_SECRET: process.env.JWT_SECRET || DEV_JWT,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  ENCRYPTION_KEY: process.env.ENCRYPTION_KEY || DEV_KEY,
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  ENABLE_JOBS: process.env.ENABLE_JOBS !== 'false',
  ENFORCE_HTTPS: process.env.ENFORCE_HTTPS === 'true',
  SERVE_CLIENT: process.env.SERVE_CLIENT === 'true',
  BACKUP_RETENTION_DAYS: Number(process.env.BACKUP_RETENTION_DAYS) || 14,
};
env.SMTP_HOST = process.env.SMTP_HOST || '';
env.SMTP_PORT = Number(process.env.SMTP_PORT) || 587;
env.SMTP_USER = process.env.SMTP_USER || '';
env.SMTP_PASS = process.env.SMTP_PASS || '';
env.SMTP_SECURE = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : env.SMTP_PORT === 465;
env.MAIL_FROM = process.env.MAIL_FROM || `FitTrack <${env.SMTP_USER || 'no-reply@fittrack.local'}>`;
env.BREVO_API_KEY = process.env.BREVO_API_KEY || '';
env.SMTP_CONFIGURED = Boolean(env.BREVO_API_KEY || (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS));
// New accounts must confirm their email with a code. Default: on when SMTP is configured, off otherwise.
env.REQUIRE_EMAIL_VERIFICATION = process.env.REQUIRE_EMAIL_VERIFICATION
  ? process.env.REQUIRE_EMAIL_VERIFICATION === 'true'
  : env.SMTP_CONFIGURED;
env.isProd = env.NODE_ENV === 'production';
env.isTest = env.NODE_ENV === 'test';

if (env.isProd && (env.JWT_SECRET === DEV_JWT || env.ENCRYPTION_KEY === DEV_KEY)) {
  throw new Error('JWT_SECRET and ENCRYPTION_KEY must be set in production');
}

module.exports = env;
