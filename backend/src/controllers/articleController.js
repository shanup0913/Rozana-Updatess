const NewsArticle = require('../models/NewsArticle');
const Category = require('../models/Category');
const Comment = require('../models/Comment');
const Bookmark = require('../models/Bookmark');
const ArticleAnalytics = require('../models/ArticleAnalytics');
const User = require('../models/User');
const { generateUniqueSlug } = require('../utils/slugGenerator');
const { sanitizeArticleHtml } = require('../utils/htmlSanitizer');
const { getIstDateString } = require('../utils/dateUtils');
const { uploadArticleImage, deleteUploadedImage } = require('../services/imageUploadService');
const { translateArticleToLanguage } = require('../services/aiAssistantService');
const { SUPPORTED_LANG_CODES, isSupportedLanguage } = require('../config/languages');
const {
  localizeArticle,
  getAvailableLanguages,
  getMissingLanguages,
} = require('../utils/articleLocalizer');

const PUBLIC_PROJECTION = '-content';

function parseTags(rawTags) {
  if (Array.isArray(rawTags)) {
    return [...new Set(rawTags.map((t) => String(t).trim()).filter(Boolean))].slice(0, 15);
  }
  if (typeof rawTags === 'string') {
    return [
      ...new Set(
        rawTags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      ),
    ].slice(0, 15);
  }
  return [];
}

function sanitizeTranslationsMap(rawTranslations = {}) {
  const clean = {};
  for (const code of SUPPORTED_LANG_CODES) {
    const entry = rawTranslations[code];
    if (!entry || typeof entry !== 'object') continue;
    const title = String(entry.title || '').trim();
    const shortDescription = String(entry.shortDescription || '').trim();
    const content = sanitizeArticleHtml(entry.content || '');
    if (!title && !shortDescription && !content) continue;
    clean[code] = {
      title: title.slice(0, 260),
      shortDescription: shortDescription.slice(0, 600),
      content,
      seoTitle: String(entry.seoTitle || title).trim().slice(0, 160),
      seoDescription: String(entry.seoDescription || shortDescription).trim().slice(0, 340),
      translationMethod: entry.translationMethod === 'ai' ? 'ai' : 'manual',
      translatedAt: entry.translatedAt ? new Date(entry.translatedAt) : new Date(),
    };
  }
  return clean;
}

/**
 * GET /api/articles/homepage?lang=en
 */
async function getHomepageData(req, res, next) {
  try {
    const lang = isSupportedLanguage(req.query.lang) ? String(req.query.lang).toLowerCase() : 'en';
    const publishedFilter = { status: 'published' };

    const [
      categories,
      breakingNews,
      featuredExplicit,
      latestNews,
      trendingNews,
      editorsPicks,
      mostRead,
    ] = await Promise.all([
      Category.find({ isActive: true }).sort({ order: 1, name: 1 }).lean(),
      NewsArticle.find({ ...publishedFilter, isBreaking: true })
        .select('title slug publishedAt category originalLanguage translations')
        .populate('category', 'name slug color')
        .sort({ publishedAt: -1 })
        .limit(12)
        .lean(),
      NewsArticle.find({ ...publishedFilter, isFeatured: true })
        .select(PUBLIC_PROJECTION)
        .populate('category', 'name slug color')
        .sort({ publishedAt: -1 })
        .limit(5)
        .lean(),
      NewsArticle.find(publishedFilter)
        .select(PUBLIC_PROJECTION)
        .populate('category', 'name slug color')
        .sort({ publishedAt: -1 })
        .limit(12)
        .lean(),
      NewsArticle.find(publishedFilter)
        .select(PUBLIC_PROJECTION)
        .populate('category', 'name slug color')
        .sort({ views: -1, publishedAt: -1 })
        .limit(6)
        .lean(),
      NewsArticle.find({ ...publishedFilter, isEditorsPick: true })
        .select(PUBLIC_PROJECTION)
        .populate('category', 'name slug color')
        .sort({ publishedAt: -1 })
        .limit(5)
        .lean(),
      NewsArticle.find(publishedFilter)
        .select('title slug views publishedAt readingTimeMinutes category featuredImage originalLanguage translations')
        .populate('category', 'name slug color')
        .sort({ views: -1, publishedAt: -1 })
        .limit(8)
        .lean(),
    ]);

    const featuredRaw = featuredExplicit.length > 0 ? featuredExplicit : latestNews.slice(0, 4);
    const tickerRaw =
      breakingNews.length > 0
        ? breakingNews
        : latestNews.slice(0, 6).map((a) => ({
            _id: a._id,
            title: a.title,
            slug: a.slug,
            publishedAt: a.publishedAt,
            category: a.category,
            originalLanguage: a.originalLanguage,
            translations: a.translations,
          }));

    const highlightSlugs = [
      'india',
      'bihar',
      'politics',
      'business',
      'technology-ai',
      'education',
      'government-jobs',
      'sports',
      'world',
      'entertainment',
      'health',
      'science',
    ];
    const highlightCategories = categories.filter((c) => highlightSlugs.includes(c.slug));

    const categorySections = await Promise.all(
      highlightCategories.map(async (cat) => {
        const articles = await NewsArticle.find({
          ...publishedFilter,
          category: cat._id,
        })
          .select(PUBLIC_PROJECTION)
          .populate('category', 'name slug color')
          .sort({ publishedAt: -1 })
          .limit(4)
          .lean();
        return {
          category: cat,
          articles: articles.map((a) => localizeArticle(a, lang)),
        };
      })
    );

    return res.json({
      success: true,
      language: lang,
      data: {
        categories,
        breakingNews: tickerRaw.map((a) => localizeArticle(a, lang)),
        featured: featuredRaw.map((a) => localizeArticle(a, lang)),
        latestNews: latestNews.map((a) => localizeArticle(a, lang)),
        trendingNews: trendingNews.map((a) => localizeArticle(a, lang)),
        editorsPicks: editorsPicks.map((a) => localizeArticle(a, lang)),
        mostRead: mostRead.map((a) => localizeArticle(a, lang)),
        categorySections: categorySections.filter((s) => s.articles.length > 0),
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/articles?lang=en
 * Supports category slug, keyword search across base + localized translations, tag, sort, pagination.
 */
async function listPublicArticles(req, res, next) {
  try {
    const {
      category,
      search,
      tag,
      breaking,
      featured,
      editorsPick,
      sort = 'latest',
      lang = 'en',
      page = 1,
      limit = 12,
    } = req.query;

    const targetLang = isSupportedLanguage(lang) ? String(lang).toLowerCase() : 'en';
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(40, Math.max(1, parseInt(limit, 10) || 12));

    const filter = { status: 'published' };

    const SECTION_SLUG_GROUPS = {
      national: ['national', 'india', 'politics', 'education', 'business', 'bihar', 'government-jobs', 'breaking-news'],
      international: ['international', 'world'],
      tech: ['tech', 'technology-ai', 'science'],
      sports: ['sports'],
    };

    if (category && category !== 'all' && category !== 'home') {
      const normalizedCat = String(category).toLowerCase();
      if (normalizedCat === 'breaking-news') {
        filter.isBreaking = true;
      } else if (SECTION_SLUG_GROUPS[normalizedCat]) {
        const groupCats = await Category.find({
          slug: { $in: SECTION_SLUG_GROUPS[normalizedCat] },
        })
          .select('_id')
          .lean();
        filter.category = { $in: groupCats.map((c) => c._id) };
      } else {
        const catDoc = await Category.findOne({ slug: normalizedCat }).lean();
        if (!catDoc) {
          return res.json({
            success: true,
            articles: [],
            category: null,
            pagination: { page: pageNum, limit: limitNum, total: 0, totalPages: 0 },
          });
        }
        filter.category = catDoc._id;
      }
    }

    if (tag) {
      filter.tags = { $regex: new RegExp(`^${String(tag).trim()}$`, 'i') };
    }
    if (breaking === 'true') filter.isBreaking = true;
    if (featured === 'true') filter.isFeatured = true;
    if (editorsPick === 'true') filter.isEditorsPick = true;

    if (search && String(search).trim()) {
      const q = String(search).trim();
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      const orClauses = [
        { title: regex },
        { shortDescription: regex },
        { tags: regex },
        { authorName: regex },
      ];
      for (const code of SUPPORTED_LANG_CODES) {
        orClauses.push({ [`translations.${code}.title`]: regex });
        orClauses.push({ [`translations.${code}.shortDescription`]: regex });
      }
      filter.$or = orClauses;
    }

    const sortOption =
      sort === 'popular' ? { views: -1, publishedAt: -1 } : { publishedAt: -1, createdAt: -1 };

    const [articles, total, activeCategory] = await Promise.all([
      NewsArticle.find(filter)
        .select(PUBLIC_PROJECTION)
        .populate('category', 'name slug color description')
        .sort(sortOption)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      NewsArticle.countDocuments(filter),
      category && category !== 'all' && category !== 'home'
        ? Category.findOne({ slug: String(category).toLowerCase() }).lean()
        : Promise.resolve(null),
    ]);

    return res.json({
      success: true,
      language: targetLang,
      articles: articles.map((a) => localizeArticle(a, targetLang)),
      category: activeCategory,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/articles/:slug?lang=en
 */
async function getArticleBySlug(req, res, next) {
  try {
    const lang = isSupportedLanguage(req.query.lang) ? String(req.query.lang).toLowerCase() : 'en';
    const article = await NewsArticle.findOne({
      slug: req.params.slug,
      status: 'published',
    })
      .populate('category', 'name slug color')
      .lean();

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const todayIst = getIstDateString();
    await Promise.all([
      NewsArticle.updateOne({ _id: article._id }, { $inc: { views: 1 } }),
      ArticleAnalytics.findOneAndUpdate(
        { article: article._id, date: todayIst },
        {
          $inc: { views: 1 },
          $setOnInsert: { category: article.category?._id || article.category },
        },
        { upsert: true }
      ),
    ]);

    article.views = (article.views || 0) + 1;

    let isBookmarked = false;
    if (req.user) {
      const [bookmarkDoc] = await Promise.all([
        Bookmark.findOne({ user: req.user._id, article: article._id }).lean(),
        User.updateOne(
          { _id: req.user._id },
          { $pull: { recentlyViewed: { article: article._id } } }
        ).then(() =>
          User.updateOne(
            { _id: req.user._id },
            {
              $push: {
                recentlyViewed: {
                  $each: [{ article: article._id, viewedAt: new Date() }],
                  $position: 0,
                  $slice: 25,
                },
              },
            }
          )
        ),
      ]);
      isBookmarked = Boolean(bookmarkDoc);
    }

    const relatedQuery = {
      _id: { $ne: article._id },
      status: 'published',
      $or: [{ category: article.category?._id || article.category }],
    };
    if (article.tags && article.tags.length > 0) {
      relatedQuery.$or.push({ tags: { $in: article.tags } });
    }

    const [relatedArticles, approvedCommentsCount] = await Promise.all([
      NewsArticle.find(relatedQuery)
        .select(PUBLIC_PROJECTION)
        .populate('category', 'name slug color')
        .sort({ publishedAt: -1 })
        .limit(4)
        .lean(),
      Comment.countDocuments({ article: article._id, status: 'approved' }),
    ]);

    const localized = localizeArticle(article, lang);

    return res.json({
      success: true,
      article: {
        ...localized,
        isBookmarked,
        commentsCount: approvedCommentsCount,
      },
      relatedArticles: relatedArticles.map((r) => localizeArticle(r, lang)),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/articles/:slug/translate
 * Translates an article on-demand via backend AI/Translation API and persists it in MongoDB for reuse.
 */
async function translatePublicArticle(req, res, next) {
  try {
    const targetLang = String(req.body.targetLang || '').toLowerCase();
    if (!isSupportedLanguage(targetLang)) {
      return res.status(400).json({ success: false, message: 'Unsupported target language' });
    }

    const article = await NewsArticle.findOne({
      slug: req.params.slug,
      status: 'published',
    }).populate('category', 'name slug color');

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const origLang = article.originalLanguage || 'en';
    if (targetLang === origLang || article.translations?.[targetLang]?.title) {
      return res.json({
        success: true,
        cached: true,
        article: localizeArticle(article.toObject(), targetLang),
      });
    }

    const translated = await translateArticleToLanguage({
      sourceLang: origLang,
      targetLang,
      title: article.title,
      shortDescription: article.shortDescription,
      content: article.content,
      seoTitle: article.seoTitle,
      seoDescription: article.seoDescription,
    });

    if (!article.translations) article.translations = {};
    article.translations[targetLang] = {
      title: translated.title,
      shortDescription: translated.shortDescription,
      content: sanitizeArticleHtml(translated.content),
      seoTitle: translated.seoTitle,
      seoDescription: translated.seoDescription,
      translationMethod: 'ai',
      translatedAt: new Date(),
    };
    article.markModified('translations');
    await article.save();

    return res.json({
      success: true,
      cached: false,
      provider: translated.provider,
      article: localizeArticle(article.toObject(), targetLang),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/articles/:slug/share
 */
async function trackArticleShare(req, res, next) {
  try {
    const article = await NewsArticle.findOne({ slug: req.params.slug, status: 'published' }).select('_id category');
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    const todayIst = getIstDateString();
    await Promise.all([
      NewsArticle.updateOne({ _id: article._id }, { $inc: { sharesCount: 1 } }),
      ArticleAnalytics.findOneAndUpdate(
        { article: article._id, date: todayIst },
        { $inc: { shares: 1 }, $setOnInsert: { category: article.category } },
        { upsert: true }
      ),
    ]);
    return res.json({ success: true });
  } catch (error) {
    return next(error);
  }
}

// ==========================================
// ADMIN ARTICLE MANAGEMENT CONTROLLERS
// ==========================================

async function listAdminArticles(req, res, next) {
  try {
    const { status = 'all', category, search, page = 1, limit = 15 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));

    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (search && String(search).trim()) {
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { authorName: regex }, { tags: regex }];
    }

    const [articles, total] = await Promise.all([
      NewsArticle.find(filter)
        .select('-content')
        .populate('category', 'name slug color')
        .sort({ updatedAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      NewsArticle.countDocuments(filter),
    ]);

    const enriched = articles.map((art) => {
      const availableLanguages = getAvailableLanguages(art);
      const missingLanguages = getMissingLanguages(art);
      const copy = { ...art };
      delete copy.translations;
      return {
        ...copy,
        availableLanguages,
        missingLanguages,
      };
    });

    return res.json({
      success: true,
      articles: enriched,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function getAdminArticleById(req, res, next) {
  try {
    const article = await NewsArticle.findById(req.params.id).populate('category', 'name slug color').lean();
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    return res.json({
      success: true,
      article: {
        ...article,
        availableLanguages: getAvailableLanguages(article),
        missingLanguages: getMissingLanguages(article),
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function createAdminArticle(req, res, next) {
  try {
    const {
      title,
      shortDescription,
      content,
      originalLanguage = 'en',
      translations = {},
      featuredImage,
      category,
      authorName,
      originalSource,
      sourceUrl,
      tags,
      seoTitle,
      seoDescription,
      status = 'draft',
      scheduledFor,
      publishedAt,
      isBreaking = false,
      isFeatured = false,
      isEditorsPick = false,
    } = req.body;

    const categoryDoc = await Category.findById(category);
    if (!categoryDoc) {
      return res.status(400).json({ success: false, message: 'Valid category is required' });
    }

    const allowedStatuses = ['draft', 'scheduled', 'published', 'unpublished', 'archived'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid article status' });
    }

    const resolvedOrigLang = isSupportedLanguage(originalLanguage) ? originalLanguage : 'en';

    let resolvedScheduledFor = null;
    let resolvedPublishedAt = null;

    if (status === 'scheduled') {
      if (!scheduledFor) {
        return res.status(400).json({
          success: false,
          message: 'Please select a future publish date and time for scheduled articles',
        });
      }
      const scheduleDate = new Date(scheduledFor);
      if (Number.isNaN(scheduleDate.getTime()) || scheduleDate <= new Date()) {
        return res.status(400).json({
          success: false,
          message: 'Scheduled publication time must be in the future',
        });
      }
      resolvedScheduledFor = scheduleDate;
    } else if (status === 'published') {
      resolvedPublishedAt = publishedAt ? new Date(publishedAt) : new Date();
    }

    const slug = await generateUniqueSlug(NewsArticle, title);
    const cleanContent = sanitizeArticleHtml(content);
    const cleanTranslations = sanitizeTranslationsMap(translations);
    delete cleanTranslations[resolvedOrigLang];

    const article = await NewsArticle.create({
      title: String(title).trim(),
      slug,
      shortDescription: String(shortDescription).trim(),
      content: cleanContent,
      originalLanguage: resolvedOrigLang,
      translations: cleanTranslations,
      featuredImage: {
        url: featuredImage?.url || '',
        publicId: featuredImage?.publicId || '',
        caption: featuredImage?.caption || '',
        alt: featuredImage?.alt || String(title).trim(),
      },
      category: categoryDoc._id,
      authorName: String(authorName || req.admin.name).trim(),
      createdByAdmin: req.admin._id,
      originalSource: originalSource ? String(originalSource).trim() : 'Rozana Update Bureau',
      sourceUrl: sourceUrl ? String(sourceUrl).trim() : '',
      tags: parseTags(tags),
      seoTitle: seoTitle ? String(seoTitle).trim() : '',
      seoDescription: seoDescription ? String(seoDescription).trim() : '',
      status,
      isBreaking: Boolean(isBreaking),
      isFeatured: Boolean(isFeatured),
      isEditorsPick: Boolean(isEditorsPick),
      scheduledFor: resolvedScheduledFor,
      publishedAt: resolvedPublishedAt,
    });

    const populated = await NewsArticle.findById(article._id).populate('category', 'name slug color').lean();

    return res.status(201).json({
      success: true,
      message:
        status === 'published'
          ? 'Article published live!'
          : status === 'scheduled'
          ? 'Article scheduled successfully!'
          : 'Article saved as draft',
      article: populated,
    });
  } catch (error) {
    return next(error);
  }
}

async function updateAdminArticle(req, res, next) {
  try {
    const article = await NewsArticle.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const {
      title,
      shortDescription,
      content,
      originalLanguage,
      translations,
      featuredImage,
      category,
      authorName,
      originalSource,
      sourceUrl,
      tags,
      seoTitle,
      seoDescription,
      status,
      scheduledFor,
      publishedAt,
      isBreaking,
      isFeatured,
      isEditorsPick,
      regenerateSlug,
    } = req.body;

    if (category) {
      const catDoc = await Category.findById(category);
      if (!catDoc) {
        return res.status(400).json({ success: false, message: 'Invalid category selected' });
      }
      article.category = catDoc._id;
    }

    if (originalLanguage && isSupportedLanguage(originalLanguage)) {
      article.originalLanguage = originalLanguage;
    }

    if (title !== undefined) {
      article.title = String(title).trim();
      if (regenerateSlug) {
        article.slug = await generateUniqueSlug(NewsArticle, article.title, article._id);
      }
    }
    if (shortDescription !== undefined) article.shortDescription = String(shortDescription).trim();
    if (content !== undefined) article.content = sanitizeArticleHtml(content);

    if (translations !== undefined && typeof translations === 'object') {
      const cleanTranslations = sanitizeTranslationsMap(translations);
      delete cleanTranslations[article.originalLanguage || 'en'];
      article.translations = cleanTranslations;
      article.markModified('translations');
    }

    if (featuredImage !== undefined) {
      article.featuredImage = {
        url: featuredImage?.url || '',
        publicId: featuredImage?.publicId || '',
        caption: featuredImage?.caption || '',
        alt: featuredImage?.alt || article.title,
      };
    }
    if (authorName !== undefined) article.authorName = String(authorName).trim();
    if (originalSource !== undefined) article.originalSource = String(originalSource).trim() || 'Rozana Update Bureau';
    if (sourceUrl !== undefined) article.sourceUrl = String(sourceUrl).trim();
    if (tags !== undefined) article.tags = parseTags(tags);
    if (seoTitle !== undefined) article.seoTitle = String(seoTitle).trim();
    if (seoDescription !== undefined) article.seoDescription = String(seoDescription).trim();
    if (isBreaking !== undefined) article.isBreaking = Boolean(isBreaking);
    if (isFeatured !== undefined) article.isFeatured = Boolean(isFeatured);
    if (isEditorsPick !== undefined) article.isEditorsPick = Boolean(isEditorsPick);

    if (status !== undefined) {
      const allowedStatuses = ['draft', 'scheduled', 'published', 'unpublished', 'archived'];
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status value' });
      }

      if (status === 'scheduled') {
        const targetTime = scheduledFor || article.scheduledFor;
        if (!targetTime) {
          return res.status(400).json({
            success: false,
            message: 'Scheduled publication date and time is required',
          });
        }
        const scheduleDate = new Date(targetTime);
        if (Number.isNaN(scheduleDate.getTime()) || scheduleDate <= new Date()) {
          return res.status(400).json({
            success: false,
            message: 'Scheduled publication time must be in the future',
          });
        }
        article.scheduledFor = scheduleDate;
        article.status = 'scheduled';
      } else if (status === 'published') {
        article.status = 'published';
        article.publishedAt = publishedAt ? new Date(publishedAt) : article.publishedAt || new Date();
        article.scheduledFor = null;
      } else {
        article.status = status;
        if (status !== 'scheduled') {
          article.scheduledFor = null;
        }
      }
    }

    await article.save();
    const populated = await NewsArticle.findById(article._id).populate('category', 'name slug color').lean();

    return res.json({
      success: true,
      message: 'Article updated successfully',
      article: {
        ...populated,
        availableLanguages: getAvailableLanguages(populated),
        missingLanguages: getMissingLanguages(populated),
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function updateArticleStatus(req, res, next) {
  try {
    const { status, scheduledFor } = req.body;
    const article = await NewsArticle.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const allowedStatuses = ['draft', 'scheduled', 'published', 'unpublished', 'archived'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid article status' });
    }

    if (status === 'scheduled') {
      const scheduleDate = new Date(scheduledFor);
      if (!scheduledFor || Number.isNaN(scheduleDate.getTime()) || scheduleDate <= new Date()) {
        return res.status(400).json({
          success: false,
          message: 'Scheduled time must be a valid future date and time',
        });
      }
      article.scheduledFor = scheduleDate;
    } else if (status === 'published') {
      article.publishedAt = article.publishedAt || new Date();
      article.scheduledFor = null;
    } else {
      article.scheduledFor = null;
    }

    article.status = status;
    await article.save();
    const populated = await NewsArticle.findById(article._id).populate('category', 'name slug color').lean();

    return res.json({
      success: true,
      message: `Article moved to ${status}`,
      article: populated,
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteAdminArticle(req, res, next) {
  try {
    const article = await NewsArticle.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    if (article.featuredImage?.publicId) {
      await deleteUploadedImage(article.featuredImage.publicId);
    }

    await Promise.all([
      NewsArticle.deleteOne({ _id: article._id }),
      Comment.deleteMany({ article: article._id }),
      Bookmark.deleteMany({ article: article._id }),
      ArticleAnalytics.deleteMany({ article: article._id }),
    ]);

    return res.json({ success: true, message: 'Article deleted permanently' });
  } catch (error) {
    return next(error);
  }
}

async function uploadImageHandler(req, res, next) {
  try {
    const uploaded = await uploadArticleImage(req.file);
    return res.status(201).json({
      success: true,
      message: 'Image uploaded successfully',
      image: uploaded,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getHomepageData,
  listPublicArticles,
  getArticleBySlug,
  translatePublicArticle,
  trackArticleShare,
  listAdminArticles,
  getAdminArticleById,
  createAdminArticle,
  updateAdminArticle,
  updateArticleStatus,
  deleteAdminArticle,
  uploadImageHandler,
};
