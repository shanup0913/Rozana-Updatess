import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import NewsCard from '../components/NewsCard';
import { publicApi } from '../services/api';
import { getLanguageMeta } from '../i18n/languages';

const SECTION_CONFIG = {
  national: {
    apiCategory: 'national',
    title: 'National News',
    badge: 'India & States Desk',
    description:
      'Comprehensive coverage of Indian politics, government updates, education, business & economy, state-wise news (including Bihar), social issues, and breaking national stories.',
    topics: [
      { label: 'All National', query: '' },
      { label: 'Indian Politics', query: 'Politics' },
      { label: 'Government Updates', query: 'Governance' },
      { label: 'Education', query: 'Education' },
      { label: 'Business & Economy', query: 'Economy' },
      { label: 'State-Wise (Bihar)', query: 'Bihar' },
      { label: 'Social Issues', query: 'Social' },
      { label: 'Breaking News', query: '__breaking__' },
      { label: 'Trending', query: '__popular__' },
    ],
  },
  international: {
    apiCategory: 'international',
    title: 'International News',
    badge: 'Global Affairs Desk',
    description:
      'World politics, international affairs, global business, world economy, diplomatic summits, country-wise dispatches, and global developments.',
    topics: [
      { label: 'All International', query: '' },
      { label: 'World Politics', query: 'World Politics' },
      { label: 'International Affairs', query: 'International' },
      { label: 'Global Business', query: 'Global Business' },
      { label: 'World Economy', query: 'Economy' },
      { label: 'Global Developments', query: 'Clean Energy' },
    ],
  },
  tech: {
    apiCategory: 'tech',
    title: 'Tech News',
    badge: 'Technology, AI & Science',
    description:
      'Artificial intelligence, latest technology, startups & innovation, gadgets & smartphones, cybersecurity, software & applications, science, and tech explainers.',
    topics: [
      { label: 'All Tech', query: '' },
      { label: 'Artificial Intelligence', query: 'AI' },
      { label: 'Startups & Innovation', query: 'Startups' },
      { label: 'Gadgets & Smartphones', query: 'Smartphones' },
      { label: 'Cybersecurity', query: 'Cybersecurity' },
      { label: 'Software & Apps', query: 'Software' },
      { label: 'Science & Space', query: 'ISRO' },
      { label: 'Tech Explainers', query: 'Tech' },
    ],
  },
  sports: {
    apiCategory: 'sports',
    title: 'Sports News',
    badge: 'Sports Arena Desk',
    description:
      'Cricket, football, hockey, badminton, tennis, tournament updates, match reports, and in-depth sports analysis.',
    topics: [
      { label: 'All Sports', query: '' },
      { label: 'Cricket', query: 'Cricket' },
      { label: 'Football', query: 'Football' },
      { label: 'Hockey', query: 'Hockey' },
      { label: 'Badminton', query: 'Badminton' },
      { label: 'Tennis', query: 'Tennis' },
      { label: 'Tournament Updates', query: 'Tournament' },
      { label: 'Match Reports', query: 'Match' },
      { label: 'Sports Analysis', query: 'Sports' },
    ],
  },
};

export default function NewsSectionPage({ sectionKey = 'national' }) {
  const cfg = SECTION_CONFIG[sectionKey] || SECTION_CONFIG.national;
  const { t, i18n } = useTranslation();
  const currentLang = getLanguageMeta(i18n.language).code;
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTopic = searchParams.get('topic') || '';
  const [sort, setSort] = useState('latest');
  const [articles, setArticles] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPage(1);
  }, [sectionKey, activeTopic, sort, currentLang]);

  useEffect(() => {
    let active = true;
    async function loadSection() {
      setLoading(true);
      try {
        const params = {
          category: cfg.apiCategory,
          sort: activeTopic === '__popular__' ? 'popular' : sort,
          page,
          limit: 12,
          lang: currentLang,
        };
        if (activeTopic === '__breaking__') {
          params.breaking = 'true';
        } else if (activeTopic && activeTopic !== '__popular__') {
          params.search = activeTopic;
        }

        const { data } = await publicApi.get('/articles', { params });
        if (!active) return;
        setArticles(data.articles || []);
        setPagination(data.pagination || { total: 0, totalPages: 1 });
      } catch (err) {
        console.error('Section fetch error:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadSection();
    return () => {
      active = false;
    };
  }, [cfg.apiCategory, activeTopic, sort, page, currentLang]);

  const handleTopicSelect = (query) => {
    if (!query) {
      setSearchParams({});
    } else {
      setSearchParams({ topic: query });
    }
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-white dark:bg-[#0B0F19]">
      <Helmet>
        <title>{cfg.title} | ROZANA UPDATES</title>
        <meta name="description" content={cfg.description} />
      </Helmet>

      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="border-b-2 border-slate-900 dark:border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-pulse-red">
              {cfg.badge}
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-black text-slate-950 dark:text-white">
              {t(`nav6.${sectionKey}`, { defaultValue: cfg.title })}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
              {cfg.description}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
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

        {/* Sub-Topic Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {cfg.topics.map((topic) => {
            const isSelected = activeTopic === topic.query;
            return (
              <button
                key={topic.label}
                type="button"
                onClick={() => handleTopicSelect(topic.query)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                  isSelected
                    ? 'border-pulse-red bg-pulse-red text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-pulse-red'
                }`}
              >
                {topic.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-72 rounded-xl bg-slate-200 dark:bg-slate-800" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-3">
            <p className="text-slate-500 text-sm">
              No articles matched this specific sub-topic yet.
            </p>
            {activeTopic && (
              <button
                type="button"
                onClick={() => handleTopicSelect('')}
                className="rounded-lg bg-pulse-red px-4 py-2 text-xs font-bold text-white"
              >
                Show All {cfg.title}
              </button>
            )}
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
