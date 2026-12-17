const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const env = require('../config/env');
const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const otp = require('../utils/otp');
const validate = require('../middleware/validate');
const { signToken, protect } = require('../middleware/auth');
const { avatarUpload, removeAvatarFile } = require('../middleware/upload');
const { notify } = require('../services/notify');
const { sendMail, codeEmail } = require('../services/mailer');

const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
const CODE_MINUTES = { verification: 15, reset: 10 };
const COOLDOWN_MS = 45 * 1000;
const MAX_CODE_TRIES = 5;

const emailRule = () => body('email').trim().isEmail().withMessage('Enter a valid email address').toLowerCase();
const passwordRule = (field = 'password', label = 'Password') =>
  body(field)
    .isLength({ min: 8 }).withMessage(`${label} must be at least 8 characters`)
    .matches(/[A-Za-z]/).withMessage(`${label} needs at least one letter`)
    .matches(/\d/).withMessage(`${label} needs at least one number`);
const codeRule = () => body('code').trim().matches(/^\d{6}$/).withMessage('Enter the 6 digit code from your email');

/** Dev helper: without SMTP the code is also returned, so the flow can be tried locally. Never in production. */
const devHint = (code) => (!env.isProd && !env.SMTP_CONFIGURED ? { devCode: code } : {});

/**
 * Create a code, store its hash, email it. kind: 'verification' | 'reset'.
 * Returns { code, emailSent }.
 */
async function issueCode(user, kind, { enforceCooldown = true } = {}) {
  const slot = user[kind];
  if (enforceCooldown && slot?.sentAt && Date.now() - slot.sentAt.getTime() < COOLDOWN_MS) {
    const wait = Math.ceil((COOLDOWN_MS - (Date.now() - slot.sentAt.getTime())) / 1000);
    throw new ApiError(429, `Please wait ${wait} seconds before asking for a new code`);
  }
  const code = otp.generate();
  user[kind] = {
    codeHash: otp.hash(code, kind, user.id),
    expiresAt: new Date(Date.now() + CODE_MINUTES[kind] * 60000),
    attempts: 0,
    sentAt: new Date(),
  };
  await user.save({ validateBeforeSave: false });
  let emailSent = true;
  try {
    const mail = codeEmail({ name: user.name.split(' ')[0], code, minutes: CODE_MINUTES[kind], kind: kind === 'verification' ? 'verify' : 'reset' });
    await sendMail({ to: user.email, ...mail });
  } catch (err) {
    emailSent = false;
    logger.error('Could not send email', { error: err.message, kind });
  }
  return { code, emailSent };
}

/** Check a submitted code; counts attempts and invalidates after too many. */
async function checkCode(user, kind, code) {
  const slot = user[kind];
  const bad = new ApiError(400, 'That code is wrong or has expired. Ask for a new one.');
  if (!slot?.codeHash || !slot.expiresAt || slot.expiresAt < new Date()) throw bad;
  if (slot.attempts >= MAX_CODE_TRIES) {
    user[kind] = undefined;
    await user.save({ validateBeforeSave: false });
    throw new ApiError(400, 'Too many wrong tries. Ask for a new code.');
  }
  if (!otp.same(slot.codeHash, otp.hash(code, kind, user.id))) {
    slot.attempts += 1;
    await user.save({ validateBeforeSave: false });
    throw bad;
  }
}

const welcome = (user) =>
  notify(user.id, { type: 'system', title: 'Welcome to FitTrack', message: 'Open the Starter guide to get your daily plan.', link: '/guide' });

/* ---------- register ---------- */

router.post(
  '/register',
  avatarUpload,
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 60 }),
    body('username')
      .trim()
      .isLength({ min: 3, max: 24 }).withMessage('Username must be 3 to 24 characters')
      .matches(/^[A-Za-z0-9_.]+$/).withMessage('Username can only use letters, numbers, dots and underscores'),
    emailRule(),
    passwordRule(),
    body('consent').custom((v) => v === true || v === 'true').withMessage('Please accept the privacy policy to create an account'),
  ],
  (req, res, next) => {
    // validation failed after the file was stored: clean it up
    if (!validationResult(req).isEmpty() && req.file) removeAvatarFile(`/uploads/avatars/${req.file.filename}`);
    next();
  },
  validate,
  asyncHandler(async (req, res) => {
    const { name, username, email, password } = req.body;
    const needsVerification = env.REQUIRE_EMAIL_VERIFICATION;
    let user;
    try {
      user = new User({
        name, username, email, password,
        avatar: req.file ? `/uploads/avatars/${req.file.filename}` : '',
        consent: { accepted: true, acceptedAt: new Date() },
        emailVerified: !needsVerification,
        onboardingDone: false,
      });
      await user.save();
    } catch (err) {
      if (req.file) removeAvatarFile(`/uploads/avatars/${req.file.filename}`);
      throw err;
    }

    if (!needsVerification) {
      await welcome(user);
      return res.status(201).json({ success: true, token: signToken(user), user });
    }
    const { code, emailSent } = await issueCode(user, 'verification', { enforceCooldown: false });
    return res.status(201).json({ success: true, needsVerification: true, email: user.email, emailSent, ...devHint(code) });
  })
);

router.post(
  '/verify-email',
  [emailRule(), codeRule()],
  validate,
  asyncHandler(async (req, res) => {
    const user = await User.findOne({ emailHash: User.hashEmail(req.body.email) });
    if (!user) throw new ApiError(400, 'That code is wrong or has expired. Ask for a new one.');
    if (user.emailVerified) throw new ApiError(400, 'This email is already verified. Please log in.');
    await checkCode(user, 'verification', req.body.code);
    user.emailVerified = true;
    user.verification = undefined;
    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });
    await welcome(user);
    res.json({ success: true, token: signToken(user), user });
  })
);

/** Always answers the same way, so it cannot be used to discover which emails are registered */
router.post(
  '/resend-code',
  [emailRule()],
  validate,
  asyncHandler(async (req, res) => {
    const user = await User.findOne({ emailHash: User.hashEmail(req.body.email) });
    let extra = {};
    if (user && !user.emailVerified) {
      const { code } = await issueCode(user, 'verification');
      extra = devHint(code);
    }
    res.json({ success: true, message: 'If that account needs verification, a new code is on its way.', ...extra });
  })
);

/* ---------- login ---------- */

router.post(
  '/login',
  [body('login').trim().notEmpty().withMessage('Enter your username or email'), body('password').notEmpty().withMessage('Enter your password')],
  validate,
  asyncHandler(async (req, res) => {
    const user = await User.findByLogin(req.body.login);
    const invalid = new ApiError(401, 'Incorrect username/email or password');
    if (!user) throw invalid;

    if (user.lockUntil && user.lockUntil > new Date()) {
      const mins = Math.ceil((user.lockUntil - Date.now()) / 60000);
      throw new ApiError(423, `Too many failed attempts. Try again in ${mins} minute${mins === 1 ? '' : 's'}.`);
    }

    const ok = await user.comparePassword(req.body.password);
    if (!ok) {
      user.failedLogins += 1;
      if (user.failedLogins >= MAX_FAILS) {
        user.lockUntil = new Date(Date.now() + LOCK_MS);
        user.failedLogins = 0;
      }
      await user.save({ validateBeforeSave: false });
      throw invalid;
    }

    if (env.REQUIRE_EMAIL_VERIFICATION && !user.emailVerified) {
      throw new ApiError(403, 'Please confirm your email first. We can send you a new code.', undefined, 'EMAIL_NOT_VERIFIED');
    }

    user.failedLogins = 0;
    user.lockUntil = undefined;
    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });
    res.json({ success: true, token: signToken(user), user });
  })
);

/* ---------- forgot / reset password ---------- */

router.post(
  '/forgot-password',
  [emailRule()],
  validate,
  asyncHandler(async (req, res) => {
    const user = await User.findOne({ emailHash: User.hashEmail(req.body.email) });
    let extra = {};
    if (user) {
      try {
        const { code } = await issueCode(user, 'reset');
        extra = devHint(code);
      } catch (err) {
        if (err.status !== 429) throw err; // cooldown: answer the same way
      }
    }
    res.json({ success: true, message: 'If that email is registered, a reset code is on its way.', ...extra });
  })
);

router.post(
  '/reset-password',
  [emailRule(), codeRule(), passwordRule('newPassword', 'New password')],
  validate,
  asyncHandler(async (req, res) => {
    const user = await User.findOne({ emailHash: User.hashEmail(req.body.email) }).select('+password');
    if (!user) throw new ApiError(400, 'That code is wrong or has expired. Ask for a new one.');
    await checkCode(user, 'reset', req.body.code);
    user.password = req.body.newPassword;
    user.reset = undefined;
    user.emailVerified = true; // receiving the code proves the mailbox is theirs
    user.failedLogins = 0;
    user.lockUntil = undefined;
    await user.save();
    res.json({ success: true, message: 'Password changed. You can log in now.' });
  })
);

router.get('/me', protect, (req, res) => res.json({ success: true, user: req.user }));

module.exports = router;
