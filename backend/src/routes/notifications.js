const router = require('express').Router();
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { protect } = require('../middleware/auth');
const { paging, pageMeta } = require('../utils/query');

router.use(protect);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const p = paging(req, 20, 50);
    const filter = { user: req.user._id };
    if (req.query.unread === 'true') filter.read = false;
    if (req.query.type) filter.type = req.query.type;
    const [items, total, unread] = await Promise.all([
      Notification.find(filter).sort('-createdAt').skip(p.skip).limit(p.limit),
      Notification.countDocuments(filter),
      Notification.countDocuments({ user: req.user._id, read: false }),
    ]);
    res.json({ success: true, items, unread, ...pageMeta(total, p) });
  })
);

router.get(
  '/unread-count',
  asyncHandler(async (req, res) => {
    res.json({ success: true, unread: await Notification.countDocuments({ user: req.user._id, read: false }) });
  })
);

router.patch(
  '/read-all',
  asyncHandler(async (req, res) => {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    res.json({ success: true });
  })
);

router.patch(
  '/:id/read',
  asyncHandler(async (req, res) => {
    const n = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: true }, { new: true });
    if (!n) throw new ApiError(404, 'Notification not found');
    res.json({ success: true, item: n });
  })
);

router.delete(
  '/',
  asyncHandler(async (req, res) => {
    await Notification.deleteMany({ user: req.user._id, ...(req.query.read === 'true' ? { read: true } : {}) });
    res.json({ success: true });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const n = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!n) throw new ApiError(404, 'Notification not found');
    res.json({ success: true });
  })
);

module.exports = router;
