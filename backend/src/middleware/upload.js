const multer = require('multer');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
]);

const storage = multer.memoryStorage();

const uploadImage = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const error = new Error('Only JPEG, PNG, WEBP, AVIF, and GIF images are allowed');
      error.statusCode = 400;
      return cb(error, false);
    }
    return cb(null, true);
  },
});

module.exports = { uploadImage };
