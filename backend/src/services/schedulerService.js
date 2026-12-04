const cron = require('node-cron');
const NewsArticle = require('../models/NewsArticle');

let cronTask = null;

/**
 * Finds all scheduled articles whose scheduledFor timestamp has passed
 * and transitions them atomically to `published`.
 */
async function publishDueScheduledArticles() {
  const now = new Date();
  const dueArticles = await NewsArticle.find({
    status: 'scheduled',
    scheduledFor: { $lte: now },
  }).select('_id title slug scheduledFor');

  if (!dueArticles.length) {
    return { publishedCount: 0, articles: [] };
  }

  const published = [];
  for (const article of dueArticles) {
    const updated = await NewsArticle.findOneAndUpdate(
      { _id: article._id, status: 'scheduled' },
      {
        $set: {
          status: 'published',
          publishedAt: article.scheduledFor || now,
        },
      },
      { new: true }
    ).select('_id title slug publishedAt');

    if (updated) {
      published.push(updated);
    }
  }

  if (published.length > 0) {
    console.log(
      `[Scheduler] Auto-published ${published.length} scheduled article(s):`,
      published.map((a) => a.slug).join(', ')
    );
  }

  return { publishedCount: published.length, articles: published };
}

function startScheduler() {
  if (cronTask) return cronTask;

  // Immediate catch-up sweep when server starts
  publishDueScheduledArticles().catch((err) => {
    console.error('[Scheduler] Initial sweep failed:', err.message);
  });

  // Check every minute for due scheduled articles
  cronTask = cron.schedule('* * * * *', () => {
    publishDueScheduledArticles().catch((err) => {
      console.error('[Scheduler] Cron sweep error:', err.message);
    });
  });

  console.log('[Scheduler] Scheduled publishing worker active (runs every minute)');
  return cronTask;
}

function stopScheduler() {
  if (cronTask) {
    cronTask.stop();
    cronTask = null;
  }
}

module.exports = {
  publishDueScheduledArticles,
  startScheduler,
  stopScheduler,
};
