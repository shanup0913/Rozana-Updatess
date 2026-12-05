import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import NewsCard from '../components/NewsCard';
import { publicApi } from '../services/api';
import { getLanguageMeta } from '../i18n/languages';

export default function CategoryPage() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const currentLang = getLanguageMeta(i18n.language).code;

  const [articles, setArticles] = useState([]);
  const [categoryInfo, setCategoryInfo] = useState(null);
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPage(1);
  }, [slug, sort, currentLang]);

  useEffect(() => {
    let active = true;
    async function loadCategory() {
      setLoading(true);
      try {
        const { data } = await publicApi.get('/articles', {
          params: { category: slug, sort, page, limit: 12, lang: currentLang },
        });
        if (!active) return;
        setArticles(data.articles || []);
        setCategoryInfo(data.category);
        setPagination(data.pagination || { total: 0, totalPages: 1 });
      } catch (err) {
        console.error('Category fetch error:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCategory();
    return () => {
      active = false;
    };
  }, [slug, sort, page, currentLang]);

  const catKey = `categories.${slug}`;
  const translatedLabel = t(catKey);
  const titleLabel =
    translatedLabel !== catKey
      ? translatedLabel
      : categoryInfo?.name ||
        slug
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-white dark:bg-[#0B0F19]">
      <Helmet>
        <title>{titleLabel} | ROZANA UPDATES</title>
        <meta
          name="description"
          content={
            categoryInfo?.description ||
            `Latest ${titleLabel} news, updates, and verified analysis on Rozana Update.`
          }
        />
      </Helmet>

      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="border-b-2 border-slate-900 dark:border-slate-100 pb-4 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-pulse-red">
              {t('brand.name')}
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-black text-slate-950 dark:text-white">
              {titleLabel}
            </h1>
            {categoryInfo?.description && (
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                {categoryInfo.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">{t('search.sortBy')}</span>
            <button
              type="button"
              onClick={() => setSort('latest')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                sort === 'latest'
                  ? 'bg-pulse-red text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              {t('search.latest')}
            </button>
            <button
              type="button"
              onClick={() => setSort('popular')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                sort === 'popular'
                  ? 'bg-pulse-red text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              {t('search.mostPopular')}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-72 rounded-xl bg-slate-200 dark:bg-slate-800" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center text-slate-500">
            {t('search.noResults')}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <NewsCard key={article._id} article={article} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold disabled:opacity-40"
                >
                  {t('search.previous')}
                </button>
                <span className="text-xs font-mono text-slate-500">
                  {t('search.pageOf', { page, total: pagination.totalPages })}
                </span>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold disabled:opacity-40"
                >
                  {t('search.next')}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
