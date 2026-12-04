const express = require('express');
const { fetchLiveNews, triggerScheduledPublish } = require('../controllers/integrationsController');
const { subscribeNewsletter } = require('../controllers/userFeaturesController');
const { publicActionLimiter } = require('../middleware/rateLimiters');
const { newsletterValidation } = require('../middleware/validators');

const router = express.Router();

router.get('/live-news', fetchLiveNews);
router.post('/newsletter/subscribe', publicActionLimiter, newsletterValidation, subscribeNewsletter);
router.post('/cron/publish-scheduled', triggerScheduledPublish);

module.exports = router;
