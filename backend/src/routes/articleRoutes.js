const express = require('express');
const {
  getHomepageData,
  listPublicArticles,
  getArticleBySlug,
  translatePublicArticle,
  trackArticleShare,
} = require('../controllers/articleController');
const { getArticleComments, createArticleComment } = require('../controllers/userFeaturesController');
const { optionalUser } = require('../middleware/auth');
const { publicActionLimiter, aiLimiter } = require('../middleware/rateLimiters');
const { commentValidation } = require('../middleware/validators');

const router = express.Router();

router.get('/homepage', getHomepageData);
router.get('/', listPublicArticles);
router.get('/:slug', optionalUser, getArticleBySlug);
router.post('/:slug/translate', aiLimiter, translatePublicArticle);
router.post('/:slug/share', trackArticleShare);
router.get('/:slug/comments', optionalUser, getArticleComments);
router.post('/:slug/comments', optionalUser, publicActionLimiter, commentValidation, createArticleComment);

module.exports = router;
