const router = require('express').Router();
const { body } = require('express-validator');
const Progress = require('../models/Progress');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { syncWeightGoals } = require('../services/notify');
const { paging, pageMeta } = require('../utils/query');
const { isDay, parseDay, dayStr } = require('../utils/dates');

router.use(protect);

const optNum = (path, min, max, label) =>
  body(path).optional({ values: 'null' }).isFloat({ min, max }).withMessage(`${label} must be between ${min} and ${max}`);

const rules = [
  body('date').optional().isISO8601().withMessage('Enter a valid date'),
  optNum('weightKg', 20, 500, 'Weight'),
  optNum('bodyFat', 1, 80, 'Body fat'),
  ...['chest', 'waist', 'hips', 'arms', 'thighs', 'neck'].map((m) => optNum(`measurements.${m}`, 10, 300, m[0].toUpperCase() + m.slice(1))),
  body('metrics').optional().isArray({ max: 20 }),
  body('metrics.*.name').trim().notEmpty().withMessage('Every metric needs a name'),
  body('metrics.*.value').isFloat().withMessage('Every metric needs a numeric value'),
];
const PICK = ['date', 'weightKg', 'bodyFat', 'measurements', 'metrics', 'notes'];
const pick = (src) => PICK.reduce((o, k) => (src[k] !== undefined ? { ...o, [k]: src[k] } : o), {});
const clean = (o) => {
  // drop blank measurement values the form may send
  if (o.measurements) Object.keys(o.measurements).forEach((k) => { if (o.measurements[k] === '' || o.measurements[k] === null) delete o.measurements[k]; });
  ['weightKg', 'bodyFat'].forEach((k) => { if (o[k] === '' || o[k] === null) delete o[k]; });
  return o;
};

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const p = paging(req, 15);
    const filter = { user: req.user._id };
    const { from, to } = req.query;
    if (isDay(from) || isDay(to)) {
      filter.date = {};
      if (isDay(from)) filter.date.$gte = parseDay(from);
      if (isDay(to)) filter.date.$lte = parseDay(to);
    }
    const [items, total] = await Promise.all([
      Progress.find(filter).sort('-date').skip(p.skip).limit(p.limit), Progress.countDocuments(filter),
    ]);
    res.json({ success: true, items, ...pageMeta(total, p) });
  })
);

/** Chart-ready series: weight, body measurements and performance metrics over time */
router.get(
  '/series',
  asyncHandler(async (req, res) => {
    const filter = { user: req.user._id };
    if (isDay(req.query.from)) filter.date = { $gte: parseDay(req.query.from) };
    const entries = await Progress.find(filter).sort('date');
    const weight = [];
    const measurements = [];
    const metricMap = {};
    entries.forEach((e) => {
      const d = dayStr(e.date);
      if (e.weightKg != null) weight.push({ date: d, weightKg: e.weightKg, bodyFat: e.bodyFat ?? null });
      const m = e.measurements && e.measurements.toObject ? e.measurements.toObject() : e.measurements || {};
      if (Object.keys(m).length) measurements.push({ date: d, ...m });
      (e.metrics || []).forEach((x) => {
        (metricMap[x.name] = metricMap[x.name] || { name: x.name, unit: x.unit, points: [] }).points.push({ date: d, value: x.value });
      });
    });
    res.json({ success: true, weight, measurements, metrics: Object.values(metricMap) });
  })
);

router.post(
  '/',
  rules,
  validate,
  asyncHandler(async (req, res) => {
    const item = await Progress.create({ ...clean(pick(req.body)), user: req.user._id });
    await syncWeightGoals(req.user._id, item.weightKg);
    if (item.weightKg != null) {
      req.user.weightKg = item.weightKg;
      await req.user.save({ validateBeforeSave: false });
    }
    res.status(201).json({ success: true, item });
  })
);

const findOwn = async (req) => {
  const e = await Progress.findOne({ _id: req.params.id, user: req.user._id });
  if (!e) throw new ApiError(404, 'Progress entry not found');
  return e;
};

router.get('/:id', asyncHandler(async (req, res) => res.json({ success: true, item: await findOwn(req) })));

router.put(
  '/:id',
  rules,
  validate,
  asyncHandler(async (req, res) => {
    const e = await findOwn(req);
    e.set(clean(pick(req.body)));
    await e.save();
    await syncWeightGoals(req.user._id, e.weightKg);
    res.json({ success: true, item: e });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await (await findOwn(req)).deleteOne();
    res.json({ success: true, message: 'Progress entry deleted' });
  })
);

module.exports = router;
