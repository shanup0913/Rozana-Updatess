import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Bookmark, History, Trash2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import NewsCard from '../components/NewsCard';
import {
  getVisitorBookmarks,
  removeVisitorBookmark,
  getVisitorRecentlyViewed,
  clearVisitorRecentlyViewed,
} from '../utils/visitorStorage';

export default function SavedStoriesPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState('bookmarks');
  const [bookmarks, setBookmarks] = useState(() => getVisitorBookmarks());
  const [recent, setRecent] = useState(() => getVisitorRecentlyViewed());

  const handleRemoveBookmark = (articleId) => {
    setBookmarks(removeVisitorBookmark(articleId));
  };

  const handleClearRecent = () => {
    clearVisitorRecentlyViewed();
    setRecent([]);
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-white dark:bg-[#0B0F19]">
      <Helmet>
        <title>{t('saved.title')} | ROZANA UPDATES</title>
      </Helmet>

      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-pulse-red">
              {t('brand.name')}
            </span>
            <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-black text-slate-950 dark:text-white">
              {t('saved.title')}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{t('saved.subtitle')}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab('bookmarks')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold ${
                tab === 'bookmarks'
                  ? 'bg-pulse-red text-white'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Bookmark className="h-4 w-4" /> {t('saved.bookmarksTab')} ({bookmarks.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('recent')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold ${
                tab === 'recent'
                  ? 'bg-pulse-red text-white'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <History className="h-4 w-4" /> {t('saved.recentTab')} ({recent.length})
            </button>
          </div>
        </div>

        {tab === 'bookmarks' && (
          <section>
            {bookmarks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500">
                {t('saved.emptyBookmarks')}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {bookmarks.map((art) => (
                  <div key={art._id || art.slug} className="relative">
                    <NewsCard article={art} />
                    <button
                      type="button"
                      onClick={() => handleRemoveBookmark(art._id)}
                      title="Remove bookmark"
                      className="absolute top-3 right-3 rounded-full bg-white/90 dark:bg-slate-900/90 p-2 text-slate-600 hover:text-pulse-red shadow"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'recent' && (
          <section className="space-y-4">
            {recent.length > 0 && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleClearRecent}
                  className="text-xs font-bold text-pulse-red hover:underline"
                >
                  {t('saved.clearRecent')}
                </button>
              </div>
            )}
            {recent.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500">
                {t('saved.emptyRecent')}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {recent.map((art) => (
                  <NewsCard key={art._id || art.slug} article={art} />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
