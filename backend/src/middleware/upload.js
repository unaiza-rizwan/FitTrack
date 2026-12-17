const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const ApiError = require('../utils/ApiError');

const dir = path.join(__dirname, '..', '..', 'uploads', 'avatars');
fs.mkdirSync(dir, { recursive: true });

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const storage = multer.diskStorage({
  destination: dir,
  filename: (req, file, cb) => cb(null, `${crypto.randomBytes(16).toString('hex')}${EXT[file.mimetype]}`),
});

const avatarUpload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(new ApiError(400, 'Profile picture must be a JPG, PNG or WebP image')),
}).single('avatar');

function removeAvatarFile(url) {
  if (!url || !url.startsWith('/uploads/avatars/')) return;
  fs.unlink(path.join(dir, path.basename(url)), () => {});
}

module.exports = { avatarUpload, removeAvatarFile };
