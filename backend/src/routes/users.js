const router = require('express').Router();
const { body } = require('express-validator');
const User = require('../models/User');
const Workout = require('../models/Workout');
const Meal = require('../models/Meal');
const Progress = require('../models/Progress');
const Goal = require('../models/Goal');
const Notification = require('../models/Notification');
const Reminder = require('../models/Reminder');
const Post = require('../models/Post');
const Ticket = require('../models/Ticket');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { avatarUpload, removeAvatarFile } = require('../middleware/upload');
const { notify } = require('../services/notify');
const { escapeRegex, paging, pageMeta } = require('../utils/query');

router.use(protect);

const publicCard = (u, me) => ({
  id: u.id,
  username: u.username,
  name: u.name,
  avatar: u.avatar,
  bio: u.privacy?.profileVisibility === 'private' ? '' : u.bio,
  isPrivate: u.privacy?.profileVisibility === 'private',
  followersCount: u.followers.length,
  followingCount: u.following.length,
  isFollowing: me ? me.following.some((f) => f.equals(u._id)) : false,
});

/* ---------- own profile ---------- */

router.put(
  '/me',
  avatarUpload,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 60 }),
    body('email').optional().trim().isEmail().withMessage('Enter a valid email address').toLowerCase(),
    body('bio').optional().isLength({ max: 240 }).withMessage('Bio can be at most 240 characters'),
    body('gender').optional({ values: 'falsy' }).isIn(['female', 'male', 'other']),
    body('fitnessLevel').optional().isIn(['beginner', 'intermediate', 'advanced']),
    body('heightCm').optional({ values: 'falsy' }).isFloat({ min: 50, max: 260 }).withMessage('Height must be between 50 and 260 cm'),
    body('weightKg').optional({ values: 'falsy' }).isFloat({ min: 20, max: 500 }).withMessage('Weight must be between 20 and 500 kg'),
    body('birthDate').optional({ values: 'falsy' }).isISO8601().withMessage('Enter a valid birth date'),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const user = req.user;
    const fields = ['name', 'bio', 'gender', 'fitnessLevel', 'heightCm', 'weightKg', 'birthDate'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) user[f] = req.body[f] === '' ? undefined : req.body[f];
    });
    if (req.body.email && req.body.email.toLowerCase() !== user.email) {
      const taken = await User.findOne({ emailHash: User.hashEmail(req.body.email), _id: { $ne: user._id } });
      if (taken) throw new ApiError(409, 'That email is already registered');
      user.email = req.body.email;
    }
    if (req.file) {
      removeAvatarFile(user.avatar);
      user.avatar = `/uploads/avatars/${req.file.filename}`;
    } else if (req.body.removeAvatar === 'true' || req.body.removeAvatar === true) {
      removeAvatarFile(user.avatar);
      user.avatar = '';
    }
    await user.save();
    res.json({ success: true, user });
  })
);

router.put(
  '/me/password',
  [
    body('currentPassword').notEmpty().withMessage('Enter your current password'),
    body('newPassword')
      .isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
      .matches(/[A-Za-z]/).withMessage('New password needs at least one letter')
      .matches(/\d/).withMessage('New password needs at least one number'),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).select('+password');
    if (!(await user.comparePassword(req.body.currentPassword))) throw new ApiError(400, 'Current password is incorrect');
    user.password = req.body.newPassword;
    await user.save();
    const { signToken } = require('../middleware/auth');
    res.json({ success: true, token: signToken(user), message: 'Password updated' });
  })
);

/* ---------- settings: preferences & privacy ---------- */

router.put(
  '/me/settings',
  [
    body('preferences.units').optional().isIn(['metric', 'imperial']),
    body('preferences.theme').optional().isIn(['dark', 'light', 'system']),
    body('preferences.dailyCalorieTarget').optional().isInt({ min: 800, max: 10000 }).withMessage('Calorie target must be between 800 and 10000'),
    body('preferences.weeklyWorkoutTarget').optional().isInt({ min: 1, max: 14 }).withMessage('Weekly target must be between 1 and 14'),
    body('privacy.profileVisibility').optional().isIn(['public', 'private']),
    body('onboardingDone').optional().isBoolean(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { preferences = {}, privacy = {} } = req.body;
    const user = req.user;
    if (req.body.onboardingDone !== undefined) user.onboardingDone = !!req.body.onboardingDone;
    ['units', 'theme', 'dailyCalorieTarget', 'weeklyWorkoutTarget'].forEach((k) => {
      if (preferences[k] !== undefined) user.preferences[k] = preferences[k];
    });
    Object.keys(preferences.notifications || {}).forEach((k) => {
      if (user.preferences.notifications[k] !== undefined) user.preferences.notifications[k] = !!preferences.notifications[k];
    });
    ['profileVisibility', 'shareWorkouts', 'shareProgress'].forEach((k) => {
      if (privacy[k] !== undefined) user.privacy[k] = privacy[k];
    });
    await user.save();
    res.json({ success: true, user });
  })
);

/* ---------- privacy: export & delete ---------- */

router.get(
  '/me/export',
  asyncHandler(async (req, res) => {
    const uid = req.user._id;
    const [workouts, meals, progress, goals, reminders, tickets, posts] = await Promise.all([
      Workout.find({ user: uid }), Meal.find({ user: uid }), Progress.find({ user: uid }), Goal.find({ user: uid }),
      Reminder.find({ user: uid }), Ticket.find({ user: uid }), Post.find({ user: uid }),
    ]);
    res.setHeader('Content-Disposition', 'attachment; filename="fittrack-my-data.json"');
    res.json({ exportedAt: new Date().toISOString(), profile: req.user, workouts, meals, progress, goals, reminders, tickets, forumPosts: posts });
  })
);

router.delete(
  '/me',
  [body('password').notEmpty().withMessage('Enter your password to confirm')],
  validate,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).select('+password');
    if (!(await user.comparePassword(req.body.password))) throw new ApiError(400, 'Password is incorrect');
    const uid = user._id;
    await Promise.all([
      Workout.deleteMany({ user: uid }), Meal.deleteMany({ user: uid }), Progress.deleteMany({ user: uid }), Goal.deleteMany({ user: uid }),
      Notification.deleteMany({ user: uid }), Reminder.deleteMany({ user: uid }), Ticket.deleteMany({ user: uid }), Post.deleteMany({ user: uid }),
      Post.updateMany({}, { $pull: { replies: { user: uid }, likes: uid } }),
      User.updateMany({}, { $pull: { followers: uid, following: uid } }),
    ]);
    removeAvatarFile(user.avatar);
    await user.deleteOne();
    res.json({ success: true, message: 'Your account and all data were deleted' });
  })
);

/* ---------- people: search, profile, follow ---------- */

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const p = paging(req, 12, 50);
    const q = String(req.query.q || '').trim();
    const filter = { _id: { $ne: req.user._id } };
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ username: rx }, { name: rx }];
    }
    if (req.query.following === 'true') filter._id = { $in: req.user.following };
    const [users, total] = await Promise.all([
      User.find(filter).sort('name').skip(p.skip).limit(p.limit), User.countDocuments(filter),
    ]);
    res.json({ success: true, users: users.map((u) => publicCard(u, req.user)), ...pageMeta(total, p) });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const u = await User.findById(req.params.id);
    if (!u) throw new ApiError(404, 'User not found');
    const card = publicCard(u, req.user);
    const mine = u.id === req.user.id;
    const visible = mine || u.privacy.profileVisibility === 'public';
    const out = { ...card, visible };
    if (visible) {
      out.fitnessLevel = u.fitnessLevel;
      out.joinedAt = u.createdAt;
      if (mine || u.privacy.shareWorkouts) {
        out.workouts = await Workout.find({ user: u._id, status: 'completed' }).sort('-date').limit(5);
      }
      if (mine || u.privacy.shareProgress) {
        out.progress = await Progress.find({ user: u._id, weightKg: { $ne: null } }).sort('-date').limit(5).select('date weightKg');
      }
    }
    res.json({ success: true, user: out });
  })
);

router.post(
  '/:id/follow',
  asyncHandler(async (req, res) => {
    if (req.params.id === req.user.id) throw new ApiError(400, 'You cannot follow yourself');
    const target = await User.findById(req.params.id);
    if (!target) throw new ApiError(404, 'User not found');
    const already = target.followers.some((f) => f.equals(req.user._id));
    if (!already) {
      await Promise.all([
        User.updateOne({ _id: target._id }, { $addToSet: { followers: req.user._id } }),
        User.updateOne({ _id: req.user._id }, { $addToSet: { following: target._id } }),
      ]);
      await notify(target._id, {
        type: 'follower',
        title: 'New follower',
        message: `${req.user.name} (@${req.user.username}) started following you.`,
        link: `/community/users/${req.user.id}`,
      });
    }
    res.json({ success: true, following: true });
  })
);

router.delete(
  '/:id/follow',
  asyncHandler(async (req, res) => {
    await Promise.all([
      User.updateOne({ _id: req.params.id }, { $pull: { followers: req.user._id } }),
      User.updateOne({ _id: req.user._id }, { $pull: { following: req.params.id } }),
    ]);
    res.json({ success: true, following: false });
  })
);

module.exports = router;
