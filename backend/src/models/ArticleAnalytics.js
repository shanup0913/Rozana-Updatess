const mongoose = require('mongoose');

const articleAnalyticsSchema = new mongoose.Schema(
  {
    article: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NewsArticle',
      required: true,
      index: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      index: true,
    },
    date: {
      type: String, // Format: YYYY-MM-DD (IST)
      required: true,
      index: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    shares: {
      type: Number,
      default: 0,
    },
    bookmarks: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: 'article_analytics',
  }
);

articleAnalyticsSchema.index({ article: 1, date: 1 }, { unique: true });
articleAnalyticsSchema.index({ date: -1, views: -1 });

module.exports = mongoose.model('ArticleAnalytics', articleAnalyticsSchema);
