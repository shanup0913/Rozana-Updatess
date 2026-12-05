import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import {
  Bookmark,
  BookmarkCheck,
  Clock,
  Eye,
  Share2,
  ExternalLink,
  MessageSquare,
  Check,
  ArrowLeft,
  Send,
  Languages,
  AlertCircle,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import NewsCard from '../components/NewsCard';
import NewsletterBox from '../components/NewsletterBox';
import { publicApi, resolveMediaUrl } from '../services/api';
import { formatIndianDateTime, formatNumberCompact } from '../utils/formatters';
import { getLanguageMeta } from '../i18n/languages';
import {
  isArticleBookmarked,
  toggleVisitorBookmark,
  recordVisitorRecentArticle,
} from '../utils/visitorStorage';

export default function ArticleDetailPage() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const currentLangMeta = getLanguageMeta(i18n.language);
  const currentLang = currentLangMeta.code;

  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [comments, setComments] = useState([]);
  const [visitorName, setVisitorName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentNotice, setCommentNotice] = useState('');
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadArticle() {
      setLoading(true);
      setError('');
      setTranslateError('');
      try {
        const [artRes, comRes] = await Promise.all([
          publicApi.get(`/articles/${slug}`, { params: { lang: currentLang } }),
          publicApi.get(`/articles/${slug}/comments`),
        ]);
        if (!active) return;

        const loadedArt = artRes.data.article;
        setArticle(loadedArt);
        setBookmarked(isArticleBookmarked(loadedArt._id));
        recordVisitorRecentArticle(loadedArt);
        setRelated(artRes.data.relatedArticles || []);
        setComments(comRes.data.comments || []);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Article could not be found.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadArticle();
    return () => {
      active = false;
    };
  }, [slug, currentLang]);

  const handleBookmarkToggle = () => {
    if (!article) return;
    const savedNow = toggleVisitorBookmark(article);
    setBookmarked(savedNow);
  };

  const trackShare = async () => {
    try {
      await publicApi.post(`/articles/${slug}/share`);
    } catch {
      // non-blocking
    }
  };

  const handleOnDemandTranslate = async () => {
    setTranslating(true);
    setTranslateError('');
    try {
      const { data } = await publicApi.post(`/articles/${slug}/translate`, {
        targetLang: currentLang,
      });
      if (data.article) {
        setArticle((prev) => ({ ...prev, ...data.article }));
      }
    } catch (err) {
      setTranslateError(
        err.response?.data?.message ||
          'Translation service is currently unavailable. Showing original language.'
      );
    } finally {
      setTranslating(false);
    }
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      trackShare();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !visitorName.trim()) return;

    setCommentNotice('');
    try {
      const { data } = await publicApi.post(`/articles/${slug}/comments`, {
        authorName: visitorName.trim(),
        content: commentText.trim(),
      });
      setCommentText('');
      setCommentNotice(data.message);
      if (data.comment?.status === 'approved') {
        setComments((prev) => [data.comment, ...prev]);
      }
    } catch (err) {
      setCommentNotice(err.response?.data?.message || 'Unable to submit comment.');
    }
  };

  const siteUrl = (import.meta.env.VITE_SITE_URL || 'https://rozanaupdate.com').replace(/\/$/, '');
  const canonicalUrl = `${siteUrl}/article/${slug}`;
  const imageUrl = resolveMediaUrl(article?.featuredImage?.url);
  const activeArticleDir = getLanguageMeta(article?.activeLanguage || 'en').dir;
  const origLangMeta = getLanguageMeta(article?.originalLanguage || 'en');

  const categorySlug = article?.category?.slug || 'india';
  const catKey = `categories.${categorySlug}`;
  const localizedCat = t(catKey) === catKey ? article?.category?.name : t(catKey);

  const structuredData = article
    ? {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        headline: article.seoTitle || article.title,
        description: article.seoDescription || article.shortDescription,
        inLanguage: article.activeLanguage || 'en',
        image: [imageUrl.startsWith('http') ? imageUrl : `${siteUrl}${imageUrl}`],
        datePublished: article.publishedAt || article.createdAt,
        dateModified: article.updatedAt || article.publishedAt,
        author: [{ '@type': 'Person', name: article.authorName }],
        publisher: {
          '@type': 'Organization',
          name: 'ROZANA UPDATES',
          url: siteUrl,
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
      }
    : null;

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-white dark:bg-[#0B0F19]">
      {article && (
        <Helmet>
          <title>{article.seoTitle || article.title} | ROZANA UPDATES</title>
          <meta name="description" content={article.seoDescription || article.shortDescription} />
          <link rel="canonical" href={canonicalUrl} />
          <meta property="og:site_name" content="ROZANA UPDATES" />
          <meta property="og:type" content="article" />
          <meta property="og:title" content={article.seoTitle || article.title} />
          <meta
            property="og:description"
            content={article.seoDescription || article.shortDescription}
          />
          <meta property="og:url" content={canonicalUrl} />
          <meta
            property="og:image"
            content={imageUrl.startsWith('http') ? imageUrl : `${siteUrl}${imageUrl}`}
          />
          <meta name="twitter:card" content="summary_large_image" />
          <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        </Helmet>
      )}

      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {loading ? (
          <div className="max-w-3xl mx-auto space-y-5 animate-pulse">
            <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          </div>
        ) : error || !article ? (
          <div className="max-w-xl mx-auto rounded-xl border border-slate-200 dark:border-slate-800 p-10 text-center">
            <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
              {t('article.notFoundTitle')}
            </h1>
            <p className="mt-2 text-sm text-slate-500">{error}</p>
            <Link
              to="/"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-pulse-red px-5 py-2.5 text-sm font-bold text-white"
            >
              <ArrowLeft className="h-4 w-4" /> {t('article.backHome')}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* MAIN ARTICLE COLUMN */}
            <article className="lg:col-span-8" dir={activeArticleDir}>
              {/* Breadcrumb & Category */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider mb-3">
                <Link to="/" className="text-slate-500 hover:text-pulse-red">
                  {t('categories.home')}
                </Link>
                <span className="text-slate-400">/</span>
                <Link to={`/category/${categorySlug}`} className="text-pulse-red hover:underline">
                  {localizedCat}
                </Link>
                {article.isBreaking && (
                  <span className="ml-2 rounded bg-pulse-red px-2 py-0.5 text-[10px] text-white">
                    {t('nav.breaking')}
                  </span>
                )}
              </div>

              {/* Language Status & Honest Translation Controls */}
              <div className="mb-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Languages className="h-4 w-4 text-pulse-red flex-shrink-0" />
                  {article.translationAvailable === false ? (
                    <span className="font-semibold text-amber-700 dark:text-amber-300">
                      {t('article.originalBadge', { lang: origLangMeta.nativeName })}
                    </span>
                  ) : (
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {t('article.translatedBadge', { lang: currentLangMeta.nativeName })}
                    </span>
                  )}

                  {article.availableLanguages && article.availableLanguages.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 ml-1">
                      {article.availableLanguages.map((code) => {
                        const meta = getLanguageMeta(code);
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => i18n.changeLanguage(code)}
                            className={`rounded px-2 py-0.5 text-[11px] font-bold transition-colors ${
                              (article.activeLanguage || 'en') === code
                                ? 'bg-pulse-red text-white'
                                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-pulse-red'
                            }`}
                          >
                            {meta.nativeName}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {article.translationAvailable === false && (
                  <button
                    type="button"
                    disabled={translating}
                    onClick={handleOnDemandTranslate}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-1.5 text-xs font-bold hover:opacity-90 disabled:opacity-50 flex-shrink-0"
                  >
                    <Languages className="h-3.5 w-3.5" />
                    {translating
                      ? t('article.translating')
                      : t('article.translateTo', { lang: currentLangMeta.nativeName })}
                  </button>
                )}
              </div>

              {translateError && (
                <div className="mb-4 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs font-medium text-amber-800 dark:text-amber-300 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{translateError}</span>
                </div>
              )}

              <h1 className="font-serif text-2xl sm:text-4xl lg:text-[2.65rem] font-black leading-tight tracking-tight break-words text-slate-950 dark:text-white">
                {article.title}
              </h1>

              <p className="mt-4 text-lg sm:text-xl text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                {article.shortDescription}
              </p>

              {/* Author, Timestamp, Source, Bookmark & Share Bar */}
              <div className="mt-6 py-4 border-y border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 text-xs sm:text-sm">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {t('article.by')} <span className="text-pulse-red">{article.authorName}</span>
                    <span className="mx-2 text-slate-400">•</span>
                    <span className="text-slate-600 dark:text-slate-300 font-normal">
                      {t('article.source')}: {article.originalSource || 'Rozana Update Bureau'}
                    </span>
                    {article.sourceUrl && (
                      <a
                        href={article.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-1.5 inline-flex items-center text-pulse-red hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono">
                    <span>
                      {t('article.published')}{' '}
                      {formatIndianDateTime(article.publishedAt || article.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {article.readingTimeMinutes}{' '}
                      {t('article.minRead')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" /> {formatNumberCompact(article.views)}{' '}
                      {t('article.views')}
                    </span>
                  </div>
                </div>

                {/* Actions: Bookmark (no login needed!) + Share */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleBookmarkToggle}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      bookmarked
                        ? 'border-pulse-red bg-pulse-red text-white'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-pulse-red'
                    }`}
                  >
                    {bookmarked ? (
                      <>
                        <BookmarkCheck className="h-4 w-4" /> {t('article.saved')}
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-4 w-4" /> {t('article.save')}
                      </>
                    )}
                  </button>

                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`${article.title} ${shareUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={trackShare}
                    className="rounded-full bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={trackShare}
                    className="rounded-full bg-slate-900 dark:bg-slate-700 hover:opacity-90 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    X
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={trackShare}
                    className="rounded-full bg-blue-600 hover:bg-blue-700 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Facebook
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:border-pulse-red"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Share2 className="h-3.5 w-3.5" />
                    )}
                    {copied ? t('article.copied') : t('article.copy')}
                  </button>
                </div>
              </div>

              {/* Featured Image */}
              <figure className="mt-6">
                <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                  <img
                    src={imageUrl}
                    alt={article.featuredImage?.alt || article.title}
                    className="w-full max-h-[500px] object-cover"
                  />
                </div>
                {article.featuredImage?.caption && (
                  <figcaption className="mt-2 text-xs text-slate-500 dark:text-slate-400 italic">
                    {article.featuredImage.caption}
                  </figcaption>
                )}
              </figure>

              {/* Full News Content */}
              <div
                className="np-article-body mt-8 text-slate-800 dark:text-slate-200"
                dangerouslySetInnerHTML={{ __html: article.content }}
              />

              {/* Tags */}
              {article.tags && article.tags.length > 0 && (
                <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1">
                    {t('article.topics')}:
                  </span>
                  {article.tags.map((tag) => (
                    <Link
                      key={tag}
                      to={`/search?tag=${encodeURIComponent(tag)}`}
                      className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-pulse-red hover:text-pulse-red"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}

              {/* COMMENTS SECTION (Open Access — No login required!) */}
              <section className="mt-12 pt-8 border-t-2 border-slate-900 dark:border-slate-100">
                <h2 className="font-serif text-2xl font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-pulse-red" /> {t('article.discussion')} (
                  {comments.length})
                </h2>

                <form onSubmit={handleCommentSubmit} className="mt-4 space-y-3">
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    placeholder={t('article.yourName')}
                    className="w-full sm:w-72 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-pulse-red focus:outline-none"
                  />
                  <textarea
                    rows={3}
                    required
                    minLength={2}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={t('article.commentPlaceholder')}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-3.5 text-sm text-slate-900 dark:text-white focus:border-pulse-red focus:outline-none"
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">{t('article.moderationNotice')}</span>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-pulse-red hover:bg-pulse-darkRed px-4 py-2 text-xs sm:text-sm font-bold text-white"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {t('article.postComment')}
                    </button>
                  </div>
                  {commentNotice && (
                    <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      {commentNotice}
                    </p>
                  )}
                </form>

                <div className="mt-6 space-y-4">
                  {comments.length === 0 ? (
                    <p className="text-sm text-slate-500">{t('article.noComments')}</p>
                  ) : (
                    comments.map((c) => (
                      <div
                        key={c._id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 p-4"
                      >
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {c.authorName}
                          </span>
                          <span className="font-mono text-slate-500">
                            {formatIndianDateTime(c.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">
                          {c.content}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </article>

            {/* SIDEBAR: RELATED NEWS + NEWSLETTER */}
            <aside className="lg:col-span-4 space-y-8">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <h3 className="font-serif text-lg font-extrabold border-b-2 border-pulse-red pb-2.5 mb-2 text-slate-950 dark:text-white">
                  {t('article.relatedStories')}
                </h3>
                {related.length === 0 ? (
                  <p className="py-4 text-sm text-slate-500">{t('article.noRelated')}</p>
                ) : (
                  <div>
                    {related.map((rel) => (
                      <NewsCard key={rel._id} article={rel} variant="compact" />
                    ))}
                  </div>
                )}
              </div>

              <NewsletterBox compact />
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
