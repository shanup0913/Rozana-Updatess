const BOOKMARKS_KEY = 'rozana_bookmarks';
const RECENT_KEY = 'rozana_recent';

function readJson(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJson(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

function toCompactArticle(article) {
  return {
    _id: article._id,
    slug: article.slug,
    title: article.title,
    shortDescription: article.shortDescription,
    featuredImage: article.featuredImage,
    category: article.category,
    authorName: article.authorName,
    publishedAt: article.publishedAt,
    readingTimeMinutes: article.readingTimeMinutes,
    originalLanguage: article.originalLanguage,
    savedAt: new Date().toISOString(),
  };
}

export function getVisitorBookmarks() {
  return readJson(BOOKMARKS_KEY);
}

export function isArticleBookmarked(articleIdOrSlug) {
  return readJson(BOOKMARKS_KEY).some(
    (b) => b._id === articleIdOrSlug || b.slug === articleIdOrSlug
  );
}

export function toggleVisitorBookmark(article) {
  const current = readJson(BOOKMARKS_KEY);
  const exists = current.some((b) => b._id === article._id || b.slug === article.slug);
  const next = exists
    ? current.filter((b) => b._id !== article._id && b.slug !== article.slug)
    : [toCompactArticle(article), ...current].slice(0, 50);
  writeJson(BOOKMARKS_KEY, next);
  return !exists;
}

export function removeVisitorBookmark(articleId) {
  const next = readJson(BOOKMARKS_KEY).filter((b) => b._id !== articleId);
  writeJson(BOOKMARKS_KEY, next);
  return next;
}

export function getVisitorRecentlyViewed() {
  return readJson(RECENT_KEY);
}

export function recordVisitorRecentArticle(article) {
  if (!article || !article.slug) return;
  const current = readJson(RECENT_KEY).filter(
    (r) => r._id !== article._id && r.slug !== article.slug
  );
  const next = [toCompactArticle(article), ...current].slice(0, 25);
  writeJson(RECENT_KEY, next);
}

export function clearVisitorRecentlyViewed() {
  writeJson(RECENT_KEY, []);
}
