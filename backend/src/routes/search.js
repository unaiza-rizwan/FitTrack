const router = require('express').Router();
const Workout = require('../models/Workout');
const Meal = require('../models/Meal');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { protect } = require('../middleware/auth');
const { escapeRegex, sortFrom } = require('../utils/query');
const { isDay, parseDay } = require('../utils/dates');

router.use(protect);

/** One search box for workouts, nutrition entries and people, with filters */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = String(req.query.q || '').trim();
    const type = req.query.type || 'all';
    const limit = Math.min(30, parseInt(req.query.limit, 10) || 10);
    const rx = q ? new RegExp(escapeRegex(q), 'i') : null;
    const dateFilter = {};
    if (isDay(req.query.from)) dateFilter.$gte = parseDay(req.query.from);
    if (isDay(req.query.to)) dateFilter.$lte = parseDay(req.query.to);
    const hasDate = Object.keys(dateFilter).length > 0;
    const out = { success: true, query: q, workouts: [], nutrition: [], users: [] };
    const jobs = [];

    if (type === 'all' || type === 'workouts') {
      const f = { user: req.user._id };
      if (rx) f.$or = [{ name: rx }, { tags: rx }, { notes: rx }, { 'exercises.name': rx }];
      if (req.query.category) f.category = req.query.category;
      if (hasDate) f.date = dateFilter;
      const sort = sortFrom(req, ['date', 'name', 'durationMin'], '-date');
      jobs.push(Workout.find(f).sort(sort).limit(limit).then((r) => { out.workouts = r; }));
    }
    if (type === 'all' || type === 'nutrition') {
      const f = { user: req.user._id };
      if (rx) f.$or = [{ 'items.name': rx }, { notes: rx }];
      if (req.query.mealType) f.mealType = req.query.mealType;
      if (hasDate) f.date = dateFilter;
      jobs.push(Meal.find(f).sort('-date').limit(limit).then((r) => { out.nutrition = r; }));
    }
    if ((type === 'all' || type === 'users') && rx) {
      jobs.push(
        User.find({ _id: { $ne: req.user._id }, $or: [{ username: rx }, { name: rx }] })
          .limit(limit)
          .then((r) => {
            out.users = r.map((u) => ({
              id: u.id, username: u.username, name: u.name, avatar: u.avatar,
              isPrivate: u.privacy.profileVisibility === 'private',
              isFollowing: req.user.following.some((f) => f.equals(u._id)),
            }));
          })
      );
    }
    await Promise.all(jobs);
    res.json(out);
  })
);

module.exports = router;
