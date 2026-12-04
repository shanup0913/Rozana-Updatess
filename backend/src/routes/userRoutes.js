const express = require('express');
const {
  getBookmarks,
  addBookmark,
  removeBookmark,
  getRecentlyViewed,
  subscribeNewsletter,
} = require('../controllers/userFeaturesController');
const { protectUser } = require('../middleware/auth');
const { publicActionLimiter } = require('../middleware/rateLimiters');
const { newsletterValidation } = require('../middleware/validators');

const router = express.Router();

router.get('/bookmarks', protectUser, getBookmarks);
router.post('/bookmarks/:articleId', protectUser, addBookmark);
router.delete('/bookmarks/:articleId', protectUser, removeBookmark);
router.get('/recently-viewed', protectUser, getRecentlyViewed);

router.post('/newsletter/subscribe', publicActionLimiter, newsletterValidation, subscribeNewsletter);

module.exports = router;
