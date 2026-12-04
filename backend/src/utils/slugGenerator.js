const slugify = require('slugify');

/**
 * Generates a unique SEO-friendly slug for a Mongoose model.
 */
async function generateUniqueSlug(Model, sourceText, excludeId = null) {
  const base =
    slugify(String(sourceText || 'news-article'), {
      lower: true,
      strict: true,
      trim: true,
    }) || `news-${Date.now()}`;

  let candidate = base.slice(0, 140);
  let counter = 1;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await Model.findOne(query).select('_id').lean();
    if (!existing) {
      return candidate;
    }
    candidate = `${base.slice(0, 130)}-${counter}`;
    counter += 1;
  }
}

module.exports = { generateUniqueSlug };
