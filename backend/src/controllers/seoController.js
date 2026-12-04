const NewsArticle = require('../models/NewsArticle');
const Category = require('../models/Category');

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function getSitemapXml(req, res, next) {
  try {
    const siteUrl = (process.env.SITE_URL || 'https://rozanaupdate.com').replace(/\/$/, '');

    const [categories, articles] = await Promise.all([
      Category.find({ isActive: true }).select('slug updatedAt').lean(),
      NewsArticle.find({ status: 'published' })
        .select('slug updatedAt publishedAt title')
        .sort({ publishedAt: -1 })
        .limit(1000)
        .lean(),
    ]);

    const urls = [
      `  <url>\n    <loc>${escapeXml(siteUrl)}/</loc>\n    <changefreq>always</changefreq>\n    <priority>1.0</priority>\n  </url>`,
    ];

    for (const cat of categories) {
      const lastmod = cat.updatedAt ? new Date(cat.updatedAt).toISOString() : new Date().toISOString();
      urls.push(
        `  <url>\n    <loc>${escapeXml(siteUrl)}/category/${escapeXml(cat.slug)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>hourly</changefreq>\n    <priority>0.8</priority>\n  </url>`
      );
    }

    for (const art of articles) {
      const lastmod = new Date(art.updatedAt || art.publishedAt || Date.now()).toISOString();
      urls.push(
        `  <url>\n    <loc>${escapeXml(siteUrl)}/article/${escapeXml(art.slug)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.9</priority>\n  </url>`
      );
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;

    res.header('Content-Type', 'application/xml; charset=utf-8');
    return res.send(xml);
  } catch (error) {
    return next(error);
  }
}

function getRobotsTxt(req, res) {
  const siteUrl = (process.env.SITE_URL || 'https://rozanaupdate.com').replace(/\/$/, '');
  const content = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/admin',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
  ].join('\n');

  res.header('Content-Type', 'text/plain; charset=utf-8');
  return res.send(content);
}

module.exports = {
  getSitemapXml,
  getRobotsTxt,
};
