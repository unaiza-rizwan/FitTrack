const router = require('express').Router();
const { body } = require('express-validator');
const Post = require('../models/Post');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { notify } = require('../services/notify');
const { escapeRegex, paging, pageMeta } = require('../utils/query');

router.use(protect);

const AUTHOR = 'name username avatar';

const shape = (post, me) => {
  const o = post.toJSON();
  o.likesCount = post.likes.length;
  o.liked = post.likes.some((l) => l.equals(me._id));
  o.repliesCount = post.replies.length;
  delete o.likes;
  return o;
};

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const p = paging(req, 10, 30);
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.q) {
      const rx = new RegExp(escapeRegex(String(req.query.q).trim()), 'i');
      filter.$or = [{ title: rx }, { body: rx }];
    }
    if (req.query.mine === 'true') filter.user = req.user._id;
    const [posts, total] = await Promise.all([
      Post.find(filter).sort('-createdAt').skip(p.skip).limit(p.limit).populate('user', AUTHOR).select('-replies.body'),
      Post.countDocuments(filter),
    ]);
    res.json({ success: true, items: posts.map((x) => shape(x, req.user)), ...pageMeta(total, p) });
  })
);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Add a title').isLength({ max: 120 }),
    body('body').trim().notEmpty().withMessage('Write something first').isLength({ max: 3000 }),
    body('category').optional().isIn(['general', 'workouts', 'nutrition', 'motivation', 'help']),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const post = await Post.create({ user: req.user._id, title: req.body.title, body: req.body.body, category: req.body.category });
    await post.populate('user', AUTHOR);
    res.status(201).json({ success: true, item: shape(post, req.user) });
  })
);

const load = async (req) => {
  const post = await Post.findById(req.params.id).populate('user', AUTHOR).populate('replies.user', AUTHOR);
  if (!post) throw new ApiError(404, 'Post not found');
  return post;
};

router.get('/:id', asyncHandler(async (req, res) => res.json({ success: true, item: shape(await load(req), req.user) })));

router.post(
  '/:id/replies',
  [body('body').trim().notEmpty().withMessage('Write a reply first').isLength({ max: 1000 })],
  validate,
  asyncHandler(async (req, res) => {
    const post = await load(req);
    post.replies.push({ user: req.user._id, body: req.body.body });
    await post.save();
    if (!post.user._id.equals(req.user._id)) {
      await notify(post.user._id, {
        type: 'forum',
        title: 'New reply to your post',
        message: `${req.user.name} replied to "${post.title}".`,
        link: `/community/posts/${post.id}`,
      });
    }
    const fresh = await load(req);
    res.status(201).json({ success: true, item: shape(fresh, req.user) });
  })
);

router.post(
  '/:id/like',
  asyncHandler(async (req, res) => {
    const post = await Post.findById(req.params.id);
    if (!post) throw new ApiError(404, 'Post not found');
    const has = post.likes.some((l) => l.equals(req.user._id));
    post.likes = has ? post.likes.filter((l) => !l.equals(req.user._id)) : [...post.likes, req.user._id];
    await post.save();
    res.json({ success: true, liked: !has, likesCount: post.likes.length });
  })
);

router.delete(
  '/:id/replies/:replyId',
  asyncHandler(async (req, res) => {
    const post = await Post.findById(req.params.id);
    if (!post) throw new ApiError(404, 'Post not found');
    const reply = post.replies.id(req.params.replyId);
    if (!reply) throw new ApiError(404, 'Reply not found');
    if (!reply.user.equals(req.user._id) && req.user.role !== 'admin') throw new ApiError(403, 'You can only delete your own replies');
    reply.deleteOne();
    await post.save();
    res.json({ success: true });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const post = await Post.findById(req.params.id);
    if (!post) throw new ApiError(404, 'Post not found');
    if (!post.user.equals(req.user._id) && req.user.role !== 'admin') throw new ApiError(403, 'You can only delete your own posts');
    await post.deleteOne();
    res.json({ success: true });
  })
);

module.exports = router;
