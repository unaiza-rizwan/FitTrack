const router = require('express').Router();
const { body } = require('express-validator');
const Ticket = require('../models/Ticket');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { protect, requireRole } = require('../middleware/auth');
const { notify } = require('../services/notify');

router.use(protect);

router.get('/', asyncHandler(async (req, res) => {
  const items = await Ticket.find({ user: req.user._id }).sort('-updatedAt');
  res.json({ success: true, items });
}));

/** Support team inbox (admin only) */
router.get('/inbox', requireRole('admin'), asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  res.json({ success: true, items: await Ticket.find(filter).sort('-updatedAt').limit(100).populate('user', 'name username') });
}));

router.post(
  '/',
  [
    body('subject').trim().notEmpty().withMessage('Add a subject').isLength({ max: 120 }),
    body('message').trim().notEmpty().withMessage('Describe what you need').isLength({ max: 3000 }),
    body('category').optional().isIn(['help', 'bug', 'feedback']),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { subject, message, category } = req.body;
    const item = await Ticket.create({ user: req.user._id, subject, message, category });
    await notify(req.user._id, { type: 'support', title: 'We got your message', message: `Ticket "${subject}" is open. We will reply here.`, link: '/support' });
    res.status(201).json({ success: true, item });
  })
);

const load = async (req, adminOk = false) => {
  const filter = { _id: req.params.id };
  if (!(adminOk && req.user.role === 'admin')) filter.user = req.user._id;
  const t = await Ticket.findOne(filter);
  if (!t) throw new ApiError(404, 'Ticket not found');
  return t;
};

router.get('/:id', asyncHandler(async (req, res) => res.json({ success: true, item: await load(req, true) })));

router.post(
  '/:id/responses',
  [body('message').trim().notEmpty().withMessage('Write a message first').isLength({ max: 3000 })],
  validate,
  asyncHandler(async (req, res) => {
    const t = await load(req, true);
    const fromSupport = req.user.role === 'admin' && !t.user.equals(req.user._id);
    t.responses.push({ from: fromSupport ? 'support' : 'user', message: req.body.message });
    t.status = fromSupport ? 'answered' : 'open';
    await t.save();
    if (fromSupport) {
      await notify(t.user, { type: 'support', title: 'Support replied', message: `New reply on "${t.subject}".`, link: '/support' });
    }
    res.status(201).json({ success: true, item: t });
  })
);

router.patch('/:id/close', asyncHandler(async (req, res) => {
  const t = await load(req, true);
  t.status = 'closed';
  await t.save();
  res.json({ success: true, item: t });
}));

module.exports = router;
