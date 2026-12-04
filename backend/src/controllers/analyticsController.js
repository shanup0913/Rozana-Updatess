const NewsArticle = require('../models/NewsArticle');
const Category = require('../models/Category');
const Comment = require('../models/Comment');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const User = require('../models/User');
const ArticleAnalytics = require('../models/ArticleAnalytics');
const { getIstDateString } = require('../utils/dateUtils');

async function getAnalyticsOverview(_req, res, next) {
  try {
    const [
      statusCounts,
      viewsAggregate,
      mostPopularArticles,
      categoryBreakdown,
      totalUsers,
      totalSubscribers,
      pendingComments,
      totalComments,
    ] = await Promise.all([
      NewsArticle.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      NewsArticle.aggregate([{ $group: { _id: null, totalViews: { $sum: '$views' } } }]),
      NewsArticle.find({ status: 'published' })
        .select('title slug views publishedAt bookmarksCount sharesCount category')
        .populate('category', 'name slug color')
        .sort({ views: -1 })
        .limit(8)
        .lean(),
      NewsArticle.aggregate([
        {
          $group: {
            _id: '$category',
            articleCount: { $sum: 1 },
            publishedCount: {
              $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] },
            },
            totalViews: { $sum: '$views' },
          },
        },
        {
          $lookup: {
            from: 'categories',
            localField: '_id',
            foreignField: '_id',
            as: 'categoryInfo',
          },
        },
        { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            name: { $ifNull: ['$categoryInfo.name', 'Uncategorized'] },
            slug: { $ifNull: ['$categoryInfo.slug', 'uncategorized'] },
            color: { $ifNull: ['$categoryInfo.color', '#C8102E'] },
            articleCount: 1,
            publishedCount: 1,
            totalViews: 1,
          },
        },
        { $sort: { totalViews: -1, articleCount: -1 } },
      ]),
      User.countDocuments(),
      NewsletterSubscriber.countDocuments({ status: 'active' }),
      Comment.countDocuments({ status: 'pending' }),
      Comment.countDocuments(),
    ]);

    const statusMap = {
      published: 0,
      draft: 0,
      scheduled: 0,
      unpublished: 0,
      archived: 0,
    };
    for (const row of statusCounts) {
      statusMap[row._id] = row.count;
    }

    // Daily stats (last 14 days in IST)
    const dailyDates = [];
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      dailyDates.push(getIstDateString(d));
    }

    const start14DaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

    const [dailyViewsAgg, dailyPublishedAgg, monthlyAgg] = await Promise.all([
      ArticleAnalytics.aggregate([
        { $match: { date: { $in: dailyDates } } },
        {
          $group: {
            _id: '$date',
            views: { $sum: '$views' },
            shares: { $sum: '$shares' },
            bookmarks: { $sum: '$bookmarks' },
          },
        },
      ]),
      NewsArticle.aggregate([
        {
          $match: {
            status: 'published',
            publishedAt: { $gte: start14DaysAgo },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$publishedAt',
                timezone: 'Asia/Kolkata',
              },
            },
            articlesPublished: { $sum: 1 },
          },
        },
      ]),
      NewsArticle.aggregate([
        {
          $match: {
            status: 'published',
            publishedAt: { $ne: null },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m',
                date: '$publishedAt',
                timezone: 'Asia/Kolkata',
              },
            },
            articlesPublished: { $sum: 1 },
            totalViews: { $sum: '$views' },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 12 },
      ]),
    ]);

    const viewsMap = new Map(dailyViewsAgg.map((r) => [r._id, r]));
    const pubMap = new Map(dailyPublishedAgg.map((r) => [r._id, r.articlesPublished]));

    const dailyStats = dailyDates.map((dateStr) => {
      const v = viewsMap.get(dateStr);
      return {
        date: dateStr,
        label: dateStr.slice(5), // MM-DD
        views: v?.views || 0,
        shares: v?.shares || 0,
        bookmarks: v?.bookmarks || 0,
        articlesPublished: pubMap.get(dateStr) || 0,
      };
    });

    const monthlyStats = monthlyAgg.map((m) => ({
      month: m._id,
      articlesPublished: m.articlesPublished,
      totalViews: m.totalViews,
    }));

    return res.json({
      success: true,
      analytics: {
        summary: {
          totalPublished: statusMap.published,
          totalDrafts: statusMap.draft,
          totalScheduled: statusMap.scheduled,
          totalUnpublished: statusMap.unpublished,
          totalArchived: statusMap.archived,
          totalViews: viewsAggregate[0]?.totalViews || 0,
          totalUsers,
          totalSubscribers,
          pendingComments,
          totalComments,
        },
        mostPopularArticles,
        categoryStats: categoryBreakdown,
        dailyStats,
        monthlyStats,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getAnalyticsOverview };
