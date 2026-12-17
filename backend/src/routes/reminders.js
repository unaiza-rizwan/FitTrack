const router = require('express').Router();
const { body } = require('express-validator');
const Reminder = require('../models/Reminder');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

router.use(protect);

const rules = [
  body('title').trim().notEmpty().withMessage('Give the reminder a title').isLength({ max: 100 }),
  body('type').optional().isIn(['workout', 'meal', 'goal', 'other']),
  body('time').matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Choose a time'),
  body('days').optional().isArray({ min: 1, max: 7 }).withMessage('Pick at least one day'),
  body('days.*').isInt({ min: 0, max: 6 }),
  body('tzOffset').optional().isInt({ min: -840, max: 840 }),
];
const PICK = ['title', 'type', 'time', 'days', 'enabled', 'tzOffset'];
const pick = (src) => PICK.reduce((o, k) => (src[k] !== undefined ? { ...o, [k]: src[k] } : o), {});

router.get('/', asyncHandler(async (req, res) => {
  res.json({ success: true, items: await Reminder.find({ user: req.user._id }).sort('time') });
}));

router.post('/', rules, validate, asyncHandler(async (req, res) => {
  const item = await Reminder.create({ ...pick(req.body), user: req.user._id });
  res.status(201).json({ success: true, item });
}));

const findOwn = async (req) => {
  const r = await Reminder.findOne({ _id: req.params.id, user: req.user._id });
  if (!r) throw new ApiError(404, 'Reminder not found');
  return r;
};

router.put('/:id', rules, validate, asyncHandler(async (req, res) => {
  const r = await findOwn(req);
  r.set(pick(req.body));
  await r.save();
  res.json({ success: true, item: r });
}));

router.patch('/:id/toggle', asyncHandler(async (req, res) => {
  const r = await findOwn(req);
  r.enabled = !r.enabled;
  await r.save();
  res.json({ success: true, item: r });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await (await findOwn(req)).deleteOne();
  res.json({ success: true });
}));

module.exports = router;
