const axios = require('axios');

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const cache = new Map();

const CATEGORY_MAP = {
  all: { gnewsTopic: 'general', newsApiCategory: 'general', query: 'India' },
  india: { gnewsTopic: 'nation', newsApiCategory: 'general', query: 'India' },
  world: { gnewsTopic: 'world', newsApiCategory: 'general', query: 'world news' },
  politics: { gnewsTopic: 'nation', newsApiCategory: 'general', query: 'India politics parliament' },
  bihar: { gnewsTopic: 'nation', newsApiCategory: 'general', query: 'Bihar Patna' },
  business: { gnewsTopic: 'business', newsApiCategory: 'business', query: 'India economy business' },
  'technology-ai': { gnewsTopic: 'technology', newsApiCategory: 'technology', query: 'artificial intelligence technology' },
  education: { gnewsTopic: 'nation', newsApiCategory: 'general', query: 'India education university exam' },
  'government-jobs': { gnewsTopic: 'nation', newsApiCategory: 'general', query: 'India UPSC SSC government recruitment' },
  sports: { gnewsTopic: 'sports', newsApiCategory: 'sports', query: 'India cricket sports' },
  entertainment: { gnewsTopic: 'entertainment', newsApiCategory: 'entertainment', query: 'Indian cinema entertainment' },
  health: { gnewsTopic: 'health', newsApiCategory: 'health', query: 'health medicine India' },
  science: { gnewsTopic: 'science', newsApiCategory: 'science', query: 'ISRO science space' },
  lifestyle: { gnewsTopic: 'general', newsApiCategory: 'general', query: 'India lifestyle culture travel' },
};

function normalizeHeadlineKey(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 80);
}

function deduplicateArticles(items) {
  const seenUrls = new Set();
  const seenTitles = new Set();
  const output = [];

  for (const item of items) {
    if (!item.title || !item.url) continue;
    const titleKey = normalizeHeadlineKey(item.title);
    if (seenUrls.has(item.url) || seenTitles.has(titleKey)) continue;
    seenUrls.add(item.url);
    seenTitles.add(titleKey);
    output.push(item);
  }
  return output;
}

async function fetchFromGNews({ scope, category, limit }) {
  const apiKey = process.env.GNEWS_API_KEY;
  if (!apiKey) return [];

  const cfg = CATEGORY_MAP[category] || CATEGORY_MAP.all;
  const isWorld = scope === 'world' || category === 'world';

  const params = {
    apikey: apiKey,
    lang: 'en',
    max: Math.min(limit, 10),
  };

  let endpoint = 'https://gnews.io/api/v4/top-headlines';
  if (category === 'bihar' || category === 'politics' || category === 'education' || category === 'government-jobs') {
    endpoint = 'https://gnews.io/api/v4/search';
    params.q = cfg.query;
    if (!isWorld) params.country = 'in';
  } else {
    params.category = cfg.gnewsTopic;
    if (!isWorld) params.country = 'in';
  }

  const res = await axios.get(endpoint, { params, timeout: 10000 });
  const articles = res.data?.articles || [];

  return articles.map((a) => ({
    id: `gnews-${Buffer.from(a.url).toString('base64').slice(0, 24)}`,
    title: a.title,
    description: a.description || '',
    url: a.url,
    imageUrl: a.image || '',
    publishedAt: a.publishedAt,
    sourceName: a.source?.name || 'External Wire',
    sourceUrl: a.source?.url || '',
    provider: 'GNews',
    isExternalApi: true,
    attributionNotice: 'External syndicated headline via GNews API. Click to read at original publisher.',
  }));
}

async function fetchFromNewsApi({ scope, category, limit }) {
  const apiKey = process.env.NEWSAPI_KEY;
  if (!apiKey) return [];

  const cfg = CATEGORY_MAP[category] || CATEGORY_MAP.all;
  const isWorld = scope === 'world' || category === 'world';

  const useEverything =
    category === 'bihar' ||
    category === 'politics' ||
    category === 'education' ||
    category === 'government-jobs' ||
    isWorld;

  const endpoint = useEverything
    ? 'https://newsapi.org/v2/everything'
    : 'https://newsapi.org/v2/top-headlines';

  const params = {
    apiKey,
    pageSize: Math.min(limit, 15),
    language: 'en',
  };

  if (useEverything) {
    params.q = cfg.query;
    params.sortBy = 'publishedAt';
  } else {
    params.country = 'in';
    params.category = cfg.newsApiCategory;
  }

  const res = await axios.get(endpoint, { params, timeout: 10000 });
  const articles = res.data?.articles || [];

  return articles
    .filter((a) => a.title && a.title !== '[Removed]' && a.url)
    .map((a) => ({
      id: `newsapi-${Buffer.from(a.url).toString('base64').slice(0, 24)}`,
      title: a.title,
      description: a.description || '',
      url: a.url,
      imageUrl: a.urlToImage || '',
      publishedAt: a.publishedAt,
      sourceName: a.source?.name || 'External Wire',
      sourceUrl: '',
      provider: 'NewsAPI',
      isExternalApi: true,
      attributionNotice: 'External syndicated headline via NewsAPI. Click to read at original publisher.',
    }));
}

async function getLiveHeadlines({ scope = 'india', category = 'all', limit = 10 } = {}) {
  const hasGNews = Boolean(process.env.GNEWS_API_KEY);
  const hasNewsApi = Boolean(process.env.NEWSAPI_KEY);

  if (!hasGNews && !hasNewsApi) {
    return {
      configured: false,
      provider: null,
      articles: [],
      fetchedAt: null,
      message:
        'Live external News API is not configured. Add GNEWS_API_KEY or NEWSAPI_KEY to backend/.env to display live third-party wire headlines.',
    };
  }

  const cacheKey = `${scope}:${category}:${limit}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.payload;
  }

  const results = [];
  const errors = [];

  if (hasGNews) {
    try {
      const gnewsItems = await fetchFromGNews({ scope, category, limit });
      results.push(...gnewsItems);
    } catch (err) {
      errors.push(`GNews: ${err.response?.data?.errors?.[0] || err.message}`);
    }
  }

  if (hasNewsApi && results.length < limit) {
    try {
      const newsApiItems = await fetchFromNewsApi({ scope, category, limit });
      results.push(...newsApiItems);
    } catch (err) {
      errors.push(`NewsAPI: ${err.response?.data?.message || err.message}`);
    }
  }

  const deduplicated = deduplicateArticles(results).slice(0, limit);
  const payload = {
    configured: true,
    providers: [hasGNews ? 'GNews' : null, hasNewsApi ? 'NewsAPI' : null].filter(Boolean),
    articles: deduplicated,
    fetchedAt: new Date().toISOString(),
    warnings: errors.length > 0 ? errors : undefined,
  };

  if (deduplicated.length > 0) {
    cache.set(cacheKey, { timestamp: Date.now(), payload });
  }

  return payload;
}

module.exports = { getLiveHeadlines };
