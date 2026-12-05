import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Search, SlidersHorizontal } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import NewsCard from '../components/NewsCard';
import { publicApi } from '../services/api';
import { getLanguageMeta } from '../i18n/languages';

export default function SearchPage() {
  const { t, i18n } = useTranslation();
  const currentLang = getLanguageMeta(i18n.language).code;
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQ = searchParams.get('q') || '';
  const initialCat = searchParams.get('category') || 'all';
  const initialSort = searchParams.get('sort') || 'latest';
  const tagParam = searchParams.get('tag') || '';

  const [queryInput, setQueryInput] = useState(initialQ);
  const [category, setCategory] = useState(initialCat);
  const [sort, setSort] = useState(initialSort);
  const [categories, setCategories] = useState([]);
  const [articles, setArticles] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicApi
      .get('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setQueryInput(searchParams.get('q') || '');
    setCategory(searchParams.get('category') || 'all');
    setSort(searchParams.get('sort') || 'latest');
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function runSearch() {
      setLoading(true);
      try {
        const { data } = await publicApi.get('/articles', {
          params: {
            search: searchParams.get('q') || undefined,
            category: searchParams.get('category') || undefined,
            tag: searchParams.get('tag') || undefined,
            sort: searchParams.get('sort') || 'latest',
            lang: currentLang,
            page,
            limit: 12,
          },
        });
        if (!active) return;
        setArticles(data.articles || []);
        setPagination(data.pagination || { total: 0, totalPages: 1 });
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    runSearch();
    return () => {
      active = false;
    };
  }, [searchParams, page, currentLang]);

  const applyFilters = (e) => {
    e?.preventDefault();
    const next = {};
    if (queryInput.trim()) next.q = queryInput.trim();
    if (category && category !== 'all') next.category = category;
    if (sort && sort !== 'latest') next.sort = sort;
    if (tagParam) next.tag = tagParam;
    setSearchParams(next);
  };

  const getLocalizedCat = (c) => {
    const k = `categories.${c.slug}`;
    const v = t(k);
    return v === k ? c.name : v;
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-white dark:bg-[#0B0F19]">
      <Helmet>
        <title>{t('search.title')} | ROZANA UPDATES</title>
      </Helmet>

      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5 sm:p-6 mb-8">
          <h1 className="font-serif text-2xl sm:text-3xl font-black text-slate-950 dark:text-white flex items-center gap-2">
            <Search className="h-6 w-6 text-pulse-red" /> {t('search.title')}
          </h1>
          {tagParam && (
            <p className="mt-1 text-xs font-semibold text-pulse-red">#{tagParam}</p>
          )}

          <form onSubmit={applyFilters} className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="search"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder={t('search.placeholder')}
              className="sm:col-span-6 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm focus:border-pulse-red focus:outline-none"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label={t('search.allCategories')}
              className="sm:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm focus:border-pulse-red focus:outline-none"
            >
              <option value="all">{t('search.allCategories')}</option>
              {categories.map((c) => (
                <option key={c._id} value={c.slug}>
                  {getLocalizedCat(c)}
                </option>
              ))}
            </select>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label={t('search.sortBy')}
              className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm focus:border-pulse-red focus:outline-none"
            >
              <option value="latest">{t('search.latestFirst')}</option>
              <option value="popular">{t('search.mostPopular')}</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-1 inline-flex items-center justify-center gap-1 rounded-lg bg-pulse-red hover:bg-pulse-darkRed px-4 py-2.5 text-sm font-bold text-white"
            >
              <SlidersHorizontal className="h-4 w-4 sm:hidden" />
              <span>{t('search.go')}</span>
            </button>
          </form>
        </div>

        <div className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
          {loading ? t('search.searching') : t('search.resultsCount', { count: pagination.total })}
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
