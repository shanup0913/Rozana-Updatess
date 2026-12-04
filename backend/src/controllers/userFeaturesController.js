const Bookmark = require('../models/Bookmark');
const Comment = require('../models/Comment');
const NewsArticle = require('../models/NewsArticle');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const User = require('../models/User');
const ArticleAnalytics = require('../models/ArticleAnalytics');
const { getIstDateString } = require('../utils/dateUtils');

// ============================
// BOOKMARKS & RECENTLY VIEWED
// ============================

async function getBookmarks(req, res, next) {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate({
        path: 'article',
        match: { status: 'published' },
        select: '-content',
        populate: { path: 'category', select: 'name slug color' },
      })
      .lean();

    const articles = bookmarks.filter((b) => b.article).map((b) => ({
      ...b.article,
      bookmarkedAt: b.createdAt,
    }));

    return res.json({ success: true, bookmarks: articles });
  } catch (error) {
    return next(error);
  }
}

async function addBookmark(req, res, next) {
  try {
    const article = await NewsArticle.findOne({
      _id: req.params.articleId,
      status: 'published',
    }).select('_id category');

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const existing = await Bookmark.findOne({ user: req.user._id, article: article._id });
    if (!existing) {
      await Bookmark.create({ user: req.user._id, article: article._id });
      const todayIst = getIstDateString();
      await Promise.all([
        NewsArticle.updateOne({ _id: article._id }, { $inc: { bookmarksCount: 1 } }),
        ArticleAnalytics.findOneAndUpdate(
          { article: article._id, date: todayIst },
          { $inc: { bookmarks: 1 }, $setOnInsert: { category: article.category } },
          { upsert: true }
        ),
      ]);
    }

    return res.status(201).json({
      success: true,
      bookmarked: true,
      message: 'Article saved to your bookmarks',
    });
  } catch (error) {
    return next(error);
  }
}

async function removeBookmark(req, res, next) {
  try {
    const deleted = await Bookmark.findOneAndDelete({
      user: req.user._id,
      article: req.params.articleId,
    });

    if (deleted) {
      await NewsArticle.updateOne(
        { _id: req.params.articleId, bookmarksCount: { $gt: 0 } },
        { $inc: { bookmarksCount: -1 } }
      );
    }

    return res.json({
      success: true,
      bookmarked: false,
      message: 'Article removed from bookmarks',
    });
  } catch (error) {
    return next(error);
  }
}

async function getRecentlyViewed(req, res, next) {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'recentlyViewed.article',
        match: { status: 'published' },
        select: '-content',
        populate: { path: 'category', select: 'name slug color' },
      })
      .lean();

    const items = (user?.recentlyViewed || [])
      .filter((entry) => entry.article)
      .map((entry) => ({
        ...entry.article,
        viewedAt: entry.viewedAt,
      }));

    return res.json({ success: true, articles: items });
  } catch (error) {
    return next(error);
  }
}

// ============================
// COMMENTS & MODERATION
// ============================

async function getArticleComments(req, res, next) {
  try {
    const article = await NewsArticle.findOne({ slug: req.params.slug, status: 'published' }).select('_id');
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const filter = { article: article._id, status: 'approved' };
    const comments = await Comment.find(filter).sort({ createdAt: -1 }).lean();

    let myPending = [];
    if (req.user) {
      myPending = await Comment.find({
        article: article._id,
        user: req.user._id,
        status: 'pending',
      })
        .sort({ createdAt: -1 })
        .lean();
    }

    return res.json({
      success: true,
      comments,
      myPendingComments: myPending,
    });
  } catch (error) {
    return next(error);
  }
}

async function createArticleComment(req, res, next) {
  try {
    const article = await NewsArticle.findOne({ slug: req.params.slug, status: 'published' }).select('_id');
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const authorName = req.user?.name || String(req.body.authorName || 'Reader').trim();
    if (authorName.length < 2) {
      return res.status(400).json({ success: false, message: 'Please enter your name (at least 2 characters)' });
    }

    const defaultStatus = process.env.DEFAULT_COMMENT_STATUS === 'approved' ? 'approved' : 'pending';
    const comment = await Comment.create({
      article: article._id,
      user: req.user?._id || undefined,
      authorName,
      content: String(req.body.content || '').trim(),
      status: defaultStatus,
    });

    return res.status(201).json({
      success: true,
      message:
        defaultStatus === 'pending'
          ? 'Comment submitted and awaiting editorial moderation'
          : 'Comment posted',
      comment,
    });
  } catch (error) {
    return next(error);
  }
}

async function listAdminComments(req, res, next) {
  try {
    const { status = 'all', page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));

    const filter = {};
    if (status && status !== 'all') filter.status = status;

    const [comments, total, counts] = await Promise.all([
      Comment.find(filter)
        .populate('article', 'title slug')
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Comment.countDocuments(filter),
      Comment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    const statusSummary = { pending: 0, approved: 0, rejected: 0 };
    for (const c of counts) {
      statusSummary[c._id] = c.count;
    }

    return res.json({
      success: true,
      comments,
      statusSummary,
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

async function moderateComment(req, res, next) {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid moderation status' });
    }

    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status,
          moderatedBy: req.admin._id,
          moderatedAt: new Date(),
        },
      },
      { new: true }
    ).populate('article', 'title slug');

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    return res.json({
      success: true,
      message: `Comment marked as ${status}`,
      comment,
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteComment(req, res, next) {
  try {
    const deleted = await Comment.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }
    return res.json({ success: true, message: 'Comment deleted' });
  } catch (error) {
    return next(error);
  }
}

// ============================
// NEWSLETTER SUBSCRIPTION
// ============================

async function subscribeNewsletter(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const name = String(req.body.name || '').trim();
    const categories = Array.isArray(req.body.categories) ? req.body.categories : ['all'];

    const existing = await NewsletterSubscriber.findOne({ email });
    if (existing) {
      if (existing.status === 'active') {
        return res.json({
          success: true,
          alreadySubscribed: true,
          message: 'You are already subscribed to the NewsPulse Daily Briefing.',
        });
      }
      existing.status = 'active';
      if (name) existing.name = name;
      existing.categories = categories;
      existing.subscribedAt = new Date();
      await existing.save();
    } else {
      await NewsletterSubscriber.create({ email, name, categories });
    }

    return res.status(201).json({
      success: true,
      message: 'Subscribed to NewsPulse Daily Briefing!',
    });
  } catch (error) {
    return next(error);
  }
}

async function listNewsletterSubscribers(_req, res, next) {
  try {
    const subscribers = await NewsletterSubscriber.find().sort({ createdAt: -1 }).limit(200).lean();
    const activeCount = await NewsletterSubscriber.countDocuments({ status: 'active' });
    return res.json({
      success: true,
      activeCount,
      subscribers,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getBookmarks,
  addBookmark,
  removeBookmark,
  getRecentlyViewed,
  getArticleComments,
  createArticleComment,
  listAdminComments,
  moderateComment,
  deleteComment,
  subscribeNewsletter,
  listNewsletterSubscribers,
};
