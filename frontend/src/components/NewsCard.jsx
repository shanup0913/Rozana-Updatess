import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Clock, Eye, Zap } from 'lucide-react';
import { formatRelativeTime, formatNumberCompact } from '../utils/formatters';
import { resolveMediaUrl } from '../services/api';
import { getLanguageMeta } from '../i18n/languages';

export default function NewsCard({ article, variant = 'standard', rank }) {
  const { t } = useTranslation();
  if (!article) return null;

  const imageUrl = resolveMediaUrl(article.featuredImage?.url);
  const categorySlug = article.category?.slug || 'india';
  const catTranslationKey = `categories.${categorySlug}`;
  const translatedCat = t(catTranslationKey);
  const categoryName =
    translatedCat === catTranslationKey ? article.category?.name || 'News' : translatedCat;

  const timeLabel = formatRelativeTime(article.publishedAt || article.createdAt);
  const showOriginalLangHint = article.translationAvailable === false;
  const origLangMeta = getLanguageMeta(article.originalLanguage || 'en');

  if (variant === 'hero') {
    return (
      <article className="group relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-all">
        <Link to={`/article/${article.slug}`} className="block relative aspect-[16/9] overflow-hidden bg-slate-900">
          <img
            src={imageUrl}
            alt={article.featuredImage?.alt || article.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              {article.isBreaking && (
                <span className="inline-flex items-center gap-1 rounded bg-pulse-red px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                  <Zap className="h-3 w-3" /> {t('nav.breaking')}
                </span>
              )}
              <span className="rounded bg-white/15 backdrop-blur-sm px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white">
                {categoryName}
              </span>
              {showOriginalLangHint && (
                <span className="rounded bg-amber-500/80 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  {origLangMeta.nativeName}
                </span>
              )}
              <span className="text-xs text-slate-200 font-mono">{timeLabel}</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold leading-tight tracking-tight group-hover:underline decoration-pulse-red decoration-2 underline-offset-4">
              {article.title}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-slate-200 line-clamp-2 max-w-3xl">
              {article.shortDescription}
            </p>
            <div className="mt-3 flex items-center gap-4 text-xs text-slate-300">
              <span className="font-medium text-white">
                {t('article.by')} {article.authorName}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {article.readingTimeMinutes || 2} {t('article.minRead')}
              </span>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className="group flex gap-3.5 py-3.5 border-b border-slate-200 dark:border-slate-800 last:border-b-0">
        <Link
          to={`/article/${article.slug}`}
          className="h-20 w-28 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800"
        >
          <img
            src={imageUrl}
            alt={article.featuredImage?.alt || article.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider mb-1">
            <Link to={`/category/${categorySlug}`} className="text-pulse-red hover:underline truncate">
              {categoryName}
            </Link>
            <span className="text-slate-400">•</span>
            <span className="text-slate-500 dark:text-slate-400 font-mono font-normal flex-shrink-0">
              {timeLabel}
            </span>
          </div>
          <Link to={`/article/${article.slug}`}>
            <h3 className="font-serif text-[15px] font-bold leading-snug text-slate-900 dark:text-slate-100 group-hover:text-pulse-red transition-colors line-clamp-2">
              {article.title}
            </h3>
          </Link>
        </div>
      </article>
    );
  }

  if (variant === 'numbered') {
    return (
      <article className="group flex items-start gap-3.5 py-3 border-b border-slate-200 dark:border-slate-800 last:border-b-0">
        <span className="font-serif text-2xl font-black text-pulse-red/85 leading-none w-7 flex-shrink-0">
          {String(rank).padStart(2, '0')}
        </span>
        <div className="min-w-0 flex-1">
          <Link to={`/article/${article.slug}`}>
            <h4 className="font-serif text-[15px] font-bold leading-snug text-slate-900 dark:text-slate-100 group-hover:text-pulse-red transition-colors line-clamp-2">
              {article.title}
            </h4>
          </Link>
          <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="font-semibold uppercase text-slate-600 dark:text-slate-300">{categoryName}</span>
            <span className="inline-flex items-center gap-1 font-mono">
              <Eye className="h-3 w-3" /> {formatNumberCompact(article.views)}
            </span>
          </div>
        </div>
      </article>
    );
  }

  // Standard Editorial Card
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-all duration-200">
      <Link
        to={`/article/${article.slug}`}
        className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800"
      >
        <img
          src={imageUrl}
          alt={article.featuredImage?.alt || article.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {article.isBreaking && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded bg-pulse-red px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow">
            <Zap className="h-3 w-3" /> {t('nav.breaking')}
          </span>
        )}
        {showOriginalLangHint && (
          <span className="absolute top-2.5 right-2.5 rounded bg-slate-950/75 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
            {origLangMeta.nativeName}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider mb-1.5">
          <Link
            to={`/category/${categorySlug}`}
            className="text-pulse-red hover:underline truncate"
          >
            {categoryName}
          </Link>
          <span className="text-slate-500 dark:text-slate-400 font-mono font-normal flex-shrink-0">
            {timeLabel}
          </span>
        </div>

        <Link to={`/article/${article.slug}`} className="block">
          <h3 className="font-serif text-lg font-bold leading-snug text-slate-900 dark:text-white group-hover:text-pulse-red transition-colors line-clamp-2">
            {article.title}
          </h3>
        </Link>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 line-clamp-2 flex-1">
          {article.shortDescription}
        </p>

        <div className="mt-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="truncate font-medium text-slate-700 dark:text-slate-300">
            {article.authorName}
          </span>
          <span className="inline-flex items-center gap-1 flex-shrink-0 font-mono">
            <Clock className="h-3 w-3" /> {article.readingTimeMinutes || 2}m
          </span>
        </div>
      </div>
    </article>
  );
}
