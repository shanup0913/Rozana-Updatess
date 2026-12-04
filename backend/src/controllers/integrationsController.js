const { getLiveHeadlines } = require('../services/liveNewsService');
const {
  runAiWritingTask,
  translateArticleToLanguage,
  getAiStatus,
} = require('../services/aiAssistantService');
const { publishDueScheduledArticles } = require('../services/schedulerService');

async function fetchLiveNews(req, res, next) {
  try {
    const { scope = 'india', category = 'all', limit = 10 } = req.query;
    const data = await getLiveHeadlines({
      scope: String(scope),
      category: String(category),
      limit: Math.min(20, Math.max(1, parseInt(limit, 10) || 10)),
    });
    return res.json({ success: true, ...data });
  } catch (error) {
    return next(error);
  }
}

async function getAiAssistantStatus(_req, res) {
  return res.json({
    success: true,
    ...getAiStatus(),
  });
}

async function runAiAssistant(req, res, next) {
  try {
    const { task, text, title } = req.body;
    const result = await runAiWritingTask({ task, text, title });
    return res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    if (error.response?.data?.error?.message) {
      return res.status(502).json({
        success: false,
        message: `AI provider error: ${error.response.data.error.message}`,
      });
    }
    return next(error);
  }
}

async function translateAdminArticle(req, res, next) {
  try {
    const { sourceLang, targetLang, title, shortDescription, content, seoTitle, seoDescription } =
      req.body;
    const translated = await translateArticleToLanguage({
      sourceLang,
      targetLang,
      title,
      shortDescription,
      content,
      seoTitle,
      seoDescription,
    });
    return res.json({
      success: true,
      translation: translated,
      disclaimer:
        'AI-translated draft: Please review terminology, names, and numbers in the target language before publishing.',
    });
  } catch (error) {
    if (error.response?.data?.error?.message) {
      return res.status(502).json({
        success: false,
        message: `Translation API error: ${error.response.data.error.message}`,
      });
    }
    return next(error);
  }
}

async function triggerScheduledPublish(req, res, next) {
  try {
    const configuredSecret = process.env.CRON_SECRET;
    const suppliedSecret = req.headers['x-cron-secret'] || req.query.secret;

    if (configuredSecret && suppliedSecret !== configuredSecret && !req.admin) {
      return res.status(401).json({ success: false, message: 'Unauthorized cron trigger' });
    }

    const result = await publishDueScheduledArticles();
    return res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  fetchLiveNews,
  getAiAssistantStatus,
  runAiAssistant,
  translateAdminArticle,
  triggerScheduledPublish,
};
