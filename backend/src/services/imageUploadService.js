const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');

function ensureUploadsDir() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function getExtensionFromMime(mimeType) {
  const map = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/avif': '.avif',
    'image/gif': '.gif',
  };
  return map[mimeType] || '.jpg';
}

async function uploadArticleImage(file) {
  if (!file || !file.buffer) {
    const err = new Error('No image file provided');
    err.statusCode = 400;
    throw err;
  }

  if (isCloudinaryConfigured()) {
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'newspulse/articles',
          resource_type: 'image',
          transformation: [{ quality: 'auto', fetch_format: 'auto', width: 1600, crop: 'limit' }],
        },
        (error, uploaded) => {
          if (error) return reject(error);
          return resolve(uploaded);
        }
      );
      uploadStream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      storage: 'cloudinary',
    };
  }

  // Safe local upload fallback when Cloudinary credentials are not configured
  ensureUploadsDir();
  const ext = getExtensionFromMime(file.mimetype);
  const filename = `np-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const fullPath = path.join(UPLOADS_DIR, filename);
  await fs.promises.writeFile(fullPath, file.buffer);

  return {
    url: `/uploads/${filename}`,
    publicId: filename,
    storage: 'local',
  };
}

async function deleteUploadedImage(publicId) {
  if (!publicId) return;
  if (isCloudinaryConfigured() && publicId.includes('/')) {
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (err) {
      console.warn('[Upload] Cloudinary delete warning:', err.message);
    }
    return;
  }

  // Local cleanup
  const safeName = path.basename(publicId);
  const localPath = path.join(UPLOADS_DIR, safeName);
  if (fs.existsSync(localPath)) {
    try {
      await fs.promises.unlink(localPath);
    } catch (err) {
      console.warn('[Upload] Local delete warning:', err.message);
    }
  }
}

module.exports = {
  uploadArticleImage,
  deleteUploadedImage,
  UPLOADS_DIR,
};
