import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Flame, Award, TrendingUp, Clock, Newspaper } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import NewsCard from '../components/NewsCard';
import NewsletterBox from '../components/NewsletterBox';
import LiveNewsWire from '../components/LiveNewsWire';
import { publicApi } from '../services/api';
import { getLanguageMeta } from '../i18n/languages';

function SectionHeader({ title, icon: Icon, to, linkLabel }) {
  return (
    <div className="flex items-center justify-between border-t-2 border-slate-900 dark:border-slate-100 pt-3 mb-5">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="h-5 w-5 text-pulse-red" />}
        <h2 className="font-serif text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
          {title}
        </h2>
      </div>
      {to && (
        <Link
          to={to}
          className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-pulse-red hover:underline"
        >
          {linkLabel} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const currentLang = getLanguageMeta(i18n.language).code;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHomepage() {
      try {
        setLoading(true);
        const res = await publicApi.get('/articles/homepage', {
          params: { lang: currentLang },
        });
        if (active) {
          setData(res.data.data);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load Rozana Update front page.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomepage();
    return () => {
      active = false;
    };
  }, [currentLang]);

  const heroArticle = data?.featured?.[0];
  const secondaryFeatured = data?.featured?.slice(1, 5) || [];
  const latestNews = data?.latestNews || [];
  const trendingNews = data?.trendingNews || [];
  const editorsPicks = data?.editorsPicks || [];
  const mostRead = data?.mostRead || [];
  const categorySections = data?.categorySections || [];

  const getLocalizedCategoryName = (cat) => {
    const key = `categories.${cat.slug}`;
    const val = t(key);
    return val === key ? cat.name : val;
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-white dark:bg-[#0B0F19]">
      <Helmet>
        <title>Rozana Update — Har Din Ki Khabar, Sabse Pehle.</title>
        <meta
          name="description"
          content="Rozana Update (rozanaupdate.com) is an open-access All India digital news portal delivering verified journalism in English, Hindi, Bengali, Urdu, Marathi, Tamil, and Telugu."
        />
        <link rel="canonical" href="https://rozanaupdate.com/" />
      </Helmet>

      <Navbar tickerArticles={data?.breakingNews || []} />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-12">
        {loading ? (
          <div className="space-y-8 animate-pulse">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 h-96 rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="lg:col-span-4 space-y-4">
                <div className="h-28 rounded-xl bg-slate-200 dark:bg-slate-800" />
                <div className="h-28 rounded-xl bg-slate-200 dark:bg-slate-800" />
                <div className="h-28 rounded-xl bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-64 rounded-xl bg-slate-200 dark:bg-slate-800" />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-8 text-center">
            <p className="text-base font-semibold text-red-700 dark:text-red-300">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-pulse-red px-4 py-2 text-sm font-bold text-white"
            >
              {t('home.retry')}
            </button>
          </div>
        ) : (
          <>
            {/* MAIN FEATURED SECTION */}
            <section aria-label="Featured news" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8">
                {heroArticle ? (
                  <NewsCard article={heroArticle} variant="hero" />
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center text-slate-500">
                    No published stories yet.
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 sm:p-5">
                <div>
                  <div className="flex items-center justify-between pb-2.5 border-b-2 border-pulse-red mb-1">
                    <h2 className="font-serif text-lg font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
                      <Flame className="h-4 w-4 text-pulse-red" /> {t('home.topHeadlines')}
                    </h2>
                    <Link
                      to="/search?sort=latest"
                      className="text-[11px] font-bold uppercase tracking-wider text-pulse-red hover:underline"
                    >
                      {t('home.allStories')}
                    </Link>
                  </div>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {(secondaryFeatured.length > 0 ? secondaryFeatured : latestNews.slice(1, 5)).map(
                      (art) => (
                        <NewsCard key={art._id} article={art} variant="compact" />
                      )
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* LATEST NEWS + MOST READ SIDEBAR */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8">
                <SectionHeader
                  title={t('home.latestNews')}
                  icon={Clock}
                  to="/search?sort=latest"
                  linkLabel={t('home.exploreArchive')}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {latestNews.slice(0, 6).map((article) => (
                    <NewsCard key={article._id} article={article} />
                  ))}
                </div>
              </div>

              <aside className="lg:col-span-4 space-y-8">
                {/* Most Read Articles */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
                  <div className="flex items-center gap-2 border-b-2 border-pulse-red pb-2.5 mb-2">
                    <TrendingUp className="h-4 w-4 text-pulse-red" />
                    <h2 className="font-serif text-lg font-extrabold text-slate-950 dark:text-white">
                      {t('home.mostRead')}
                    </h2>
                  </div>
                  <div>
                    {mostRead.slice(0, 6).map((article, index) => (
                      <NewsCard
                        key={article._id}
                        article={article}
                        variant="numbered"
                        rank={index + 1}
                      />
                    ))}
                  </div>
                </div>

                {/* Editor's Picks */}
                {editorsPicks.length > 0 && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5">
                    <div className="flex items-center gap-2 border-b-2 border-slate-900 dark:border-slate-200 pb-2.5 mb-2">
                      <Award className="h-4 w-4 text-pulse-red" />
                      <h2 className="font-serif text-lg font-extrabold text-slate-950 dark:text-white">
                        {t('home.editorsPicks')}
                      </h2>
                    </div>
                    <div>
                      {editorsPicks.slice(0, 4).map((article) => (
                        <NewsCard key={article._id} article={article} variant="compact" />
                      ))}
                    </div>
                  </div>
                )}
              </aside>
            </section>

            {/* TRENDING NEWS STRIP */}
            {trendingNews.length > 0 && (
              <section>
                <SectionHeader
                  title={t('home.trendingIndia')}
                  icon={TrendingUp}
                  to="/search?sort=popular"
                  linkLabel={t('home.mostPopular')}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {trendingNews.slice(0, 3).map((article) => (
                    <NewsCard key={article._id} article={article} />
                  ))}
                </div>
              </section>
            )}

            {/* CATEGORY-WISE NEWS SECTIONS */}
            {categorySections.length > 0 && (
              <section className="space-y-12">
                {categorySections.map(({ category, articles }) => {
                  const localizedCatName = getLocalizedCategoryName(category);
                  return (
                    <div key={category._id}>
                      <SectionHeader
                        title={localizedCatName}
                        icon={Newspaper}
                        to={`/category/${category.slug}`}
                        linkLabel={t('home.moreIn', { category: localizedCatName })}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {articles.map((article) => (
                          <NewsCard key={article._id} article={article} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </section>
            )}

            {/* EXTERNAL LIVE NEWS API WIRE */}
            <LiveNewsWire limit={6} />

            {/* NEWSLETTER SUBSCRIPTION */}
            <NewsletterBox />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
