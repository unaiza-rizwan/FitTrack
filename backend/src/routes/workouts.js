const router = require('express').Router();
const { body } = require('express-validator');
const Workout = require('../models/Workout');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { notify, syncWorkoutGoals } = require('../services/notify');
const { escapeRegex, paging, sortFrom, pageMeta } = require('../utils/query');
const { isDay, parseDay } = require('../utils/dates');

router.use(protect);

const rules = [
  body('name').trim().notEmpty().withMessage('Workout name is required').isLength({ max: 80 }),
  body('category').optional().isIn(Workout.CATEGORIES).withMessage('Choose a valid category'),
  body('date').optional().isISO8601().withMessage('Enter a valid date'),
  body('durationMin').optional().isFloat({ min: 0, max: 1440 }).withMessage('Duration must be between 0 and 1440 minutes'),
  body('tags').optional().isArray({ max: 10 }).withMessage('Use at most 10 tags'),
  body('exercises').optional().isArray({ max: 50 }).withMessage('A workout can have up to 50 exercises'),
  body('exercises.*.name').trim().notEmpty().withMessage('Every exercise needs a name'),
  body('exercises.*.sets').optional().isInt({ min: 0, max: 100 }).withMessage('Sets must be between 0 and 100'),
  body('exercises.*.reps').optional().isInt({ min: 0, max: 1000 }).withMessage('Reps must be between 0 and 1000'),
  body('exercises.*.weight').optional().isFloat({ min: 0, max: 2000 }).withMessage('Weight must be 0 or more'),
];

const PICK = ['name', 'category', 'tags', 'date', 'durationMin', 'caloriesBurned', 'exercises', 'notes'];
const pick = (src) => PICK.reduce((o, k) => (src[k] !== undefined ? { ...o, [k]: src[k] } : o), {});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const p = paging(req, 12);
    const { q, category, tag, status, from, to } = req.query;
    const filter = { user: req.user._id };
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (tag) filter.tags = String(tag).toLowerCase();
    if (q) {
      const rx = new RegExp(escapeRegex(String(q).trim()), 'i');
      filter.$or = [{ name: rx }, { tags: rx }, { notes: rx }, { 'exercises.name': rx }];
    }
    if (isDay(from) || isDay(to)) {
      filter.date = {};
      if (isDay(from)) filter.date.$gte = parseDay(from);
      if (isDay(to)) filter.date.$lte = parseDay(to);
    }
    const sort = sortFrom(req, ['date', 'name', 'durationMin', 'createdAt'], '-date');
    const [items, total] = await Promise.all([
      Workout.find(filter).sort(sort).skip(p.skip).limit(p.limit), Workout.countDocuments(filter),
    ]);
    res.json({ success: true, items, ...pageMeta(total, p) });
  })
);

router.get(
  '/meta/tags',
  asyncHandler(async (req, res) => {
    const tags = await Workout.distinct('tags', { user: req.user._id });
    res.json({ success: true, tags: tags.sort() });
  })
);

router.post(
  '/',
  rules,
  validate,
  asyncHandler(async (req, res) => {
    const workout = await Workout.create({ ...pick(req.body), user: req.user._id });
    res.status(201).json({ success: true, item: workout });
  })
);

const findOwn = async (req) => {
  const w = await Workout.findOne({ _id: req.params.id, user: req.user._id });
  if (!w) throw new ApiError(404, 'Workout not found');
  return w;
};

router.get('/:id', asyncHandler(async (req, res) => res.json({ success: true, item: await findOwn(req) })));

router.put(
  '/:id',
  rules,
  validate,
  asyncHandler(async (req, res) => {
    const w = await findOwn(req);
    w.set(pick(req.body));
    await w.save();
    res.json({ success: true, item: w });
  })
);

router.patch(
  '/:id/complete',
  asyncHandler(async (req, res) => {
    const w = await findOwn(req);
    const wasDone = w.status === 'completed';
    w.status = wasDone ? 'planned' : 'completed';
    w.completedAt = wasDone ? undefined : new Date();
    await w.save();
    if (!wasDone) {
      await notify(req.user._id, {
        type: 'workout',
        title: 'Workout completed',
        message: `${w.name} is done${w.durationMin ? ` (${w.durationMin} min)` : ''}. Nice work!`,
        link: '/workouts',
      });
    }
    await syncWorkoutGoals(req.user._id);
    res.json({ success: true, item: w });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const w = await findOwn(req);
    await w.deleteOne();
    res.json({ success: true, message: 'Workout deleted' });
  })
);

module.exports = router;
