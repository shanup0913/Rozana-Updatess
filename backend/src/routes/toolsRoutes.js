const express = require('express');
const { fetchToolsAiStatus, executePublicAiTool } = require('../controllers/toolsController');
const { aiLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.get('/ai-status', fetchToolsAiStatus);
router.post('/ai-run', aiLimiter, executePublicAiTool);

module.exports = router;
