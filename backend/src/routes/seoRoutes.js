const express = require('express');
const { getSitemapXml, getRobotsTxt } = require('../controllers/seoController');

const router = express.Router();

router.get('/sitemap.xml', getSitemapXml);
router.get('/robots.txt', getRobotsTxt);

module.exports = router;
