const router = require('express').Router();
const { body } = require('express-validator');
const Meal = require('../models/Meal');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { escapeRegex, paging, sortFrom, pageMeta } = require('../utils/query');
const { isDay, parseDay, today } = require('../utils/dates');

router.use(protect);

const rules = [
  body('mealType').isIn(Meal.MEAL_TYPES).withMessage('Choose breakfast, lunch, dinner or snack'),
  body('date').optional().isISO8601().withMessage('Enter a valid date'),
  body('items').isArray({ min: 1, max: 40 }).withMessage('Add at least one food item'),
  body('items.*.name').trim().notEmpty().withMessage('Every food item needs a name'),
  body('items.*.quantity').optional().isFloat({ min: 0 }).withMessage('Quantity must be 0 or more'),
  body('items.*.calories').optional().isFloat({ min: 0, max: 20000 }).withMessage('Calories must be 0 or more'),
  body('items.*.protein').optional().isFloat({ min: 0 }).withMessage('Protein must be 0 or more'),
  body('items.*.carbs').optional().isFloat({ min: 0 }).withMessage('Carbs must be 0 or more'),
  body('items.*.fat').optional().isFloat({ min: 0 }).withMessage('Fat must be 0 or more'),
];
const PICK = ['date', 'mealType', 'items', 'notes'];
const pick = (src) => PICK.reduce((o, k) => (src[k] !== undefined ? { ...o, [k]: src[k] } : o), {});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const p = paging(req, 15);
    const { q, mealType, from, to } = req.query;
    const filter = { user: req.user._id };
    if (mealType) filter.mealType = mealType;
    if (q) filter['items.name'] = new RegExp(escapeRegex(String(q).trim()), 'i');
    if (isDay(from) || isDay(to)) {
      filter.date = {};
      if (isDay(from)) filter.date.$gte = parseDay(from);
      if (isDay(to)) filter.date.$lte = parseDay(to);
    }
    const sort = sortFrom(req, ['date', 'calories', 'createdAt'], '-date');
    const [items, total] = await Promise.all([Meal.find(filter).sort(sort).skip(p.skip).limit(p.limit), Meal.countDocuments(filter)]);
    res.json({ success: true, items, ...pageMeta(total, p) });
  })
);

/** Totals for one day, with a breakdown by meal type */
router.get(
  '/daily',
  asyncHandler(async (req, res) => {
    const day = isDay(req.query.date) ? req.query.date : today(req);
    const meals = await Meal.find({ user: req.user._id, date: parseDay(day) }).sort('createdAt');
    const totals = meals.reduce(
      (t, m) => ({ calories: t.calories + m.calories, protein: t.protein + m.protein, carbs: t.carbs + m.carbs, fat: t.fat + m.fat }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
    Object.keys(totals).forEach((k) => { totals[k] = Math.round(totals[k] * 10) / 10; });
    res.json({ success: true, date: day, target: req.user.preferences.dailyCalorieTarget, totals, meals });
  })
);

router.post(
  '/',
  rules,
  validate,
  asyncHandler(async (req, res) => {
    const item = await Meal.create({ ...pick(req.body), user: req.user._id });
    res.status(201).json({ success: true, item });
  })
);

const findOwn = async (req) => {
  const m = await Meal.findOne({ _id: req.params.id, user: req.user._id });
  if (!m) throw new ApiError(404, 'Meal entry not found');
  return m;
};

router.get('/:id', asyncHandler(async (req, res) => res.json({ success: true, item: await findOwn(req) })));

router.put(
  '/:id',
  rules,
  validate,
  asyncHandler(async (req, res) => {
    const m = await findOwn(req);
    m.set(pick(req.body));
    await m.save();
    res.json({ success: true, item: m });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await (await findOwn(req)).deleteOne();
    res.json({ success: true, message: 'Meal entry deleted' });
  })
);

module.exports = router;
