const router = require('express').Router();
const { body } = require('express-validator');
const Goal = require('../models/Goal');
const Progress = require('../models/Progress');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { checkGoal } = require('../services/notify');

router.use(protect);

const rules = [
  body('title').trim().notEmpty().withMessage('Give your goal a title').isLength({ max: 100 }),
  body('type').optional().isIn(['weight', 'workouts', 'custom']),
  body('direction').optional().isIn(['increase', 'decrease']),
  body('target').isFloat().withMessage('Set a numeric target'),
  body('startValue').optional().isFloat(),
  body('current').optional().isFloat(),
  body('deadline').optional({ values: 'falsy' }).isISO8601().withMessage('Enter a valid deadline'),
];
const PICK = ['title', 'type', 'direction', 'startValue', 'current', 'target', 'unit', 'deadline'];
const pick = (src) => PICK.reduce((o, k) => (src[k] !== undefined && src[k] !== '' ? { ...o, [k]: src[k] } : o), {});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = { user: req.user._id };
    if (req.query.status) filter.status = req.query.status;
    const items = await Goal.find(filter).sort({ status: 1, deadline: 1, createdAt: -1 });
    res.json({ success: true, items });
  })
);

router.post(
  '/',
  rules,
  validate,
  asyncHandler(async (req, res) => {
    const data = pick(req.body);
    if (data.type === 'weight') {
      const last = await Progress.findOne({ user: req.user._id, weightKg: { $ne: null } }).sort('-date');
      const w = last ? last.weightKg : req.user.weightKg;
      if (w != null) {
        data.startValue = Number(data.startValue ?? w);
        data.current = w;
      }
      data.direction = data.direction || (data.target < (w ?? data.target) ? 'decrease' : 'increase');
      data.unit = data.unit || 'kg';
    }
    if (data.type === 'workouts') { data.startValue = 0; data.current = 0; data.unit = data.unit || 'workouts'; }
    const goal = await Goal.create({ ...data, user: req.user._id });
    res.status(201).json({ success: true, item: goal });
  })
);

const findOwn = async (req) => {
  const g = await Goal.findOne({ _id: req.params.id, user: req.user._id });
  if (!g) throw new ApiError(404, 'Goal not found');
  return g;
};

router.put(
  '/:id',
  rules,
  validate,
  asyncHandler(async (req, res) => {
    const g = await findOwn(req);
    g.set(pick(req.body));
    if (g.status === 'achieved' && !g.isReached()) { g.status = 'active'; g.achievedAt = undefined; }
    await g.save();
    await checkGoal(g);
    res.json({ success: true, item: g });
  })
);

/** Update the current value of a custom goal */
router.patch(
  '/:id/progress',
  [body('current').isFloat().withMessage('Enter a number')],
  validate,
  asyncHandler(async (req, res) => {
    const g = await findOwn(req);
    g.current = Number(req.body.current);
    await g.save();
    await checkGoal(g);
    res.json({ success: true, item: g });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await (await findOwn(req)).deleteOne();
    res.json({ success: true, message: 'Goal deleted' });
  })
);

module.exports = router;
