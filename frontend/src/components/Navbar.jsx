import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, Sun, Moon, Menu, X, Bookmark } from 'lucide-react';
import BrandLogo from './BrandLogo';
import LanguageSelector from './LanguageSelector';
import { useTheme } from '../context/ThemeContext';
import { formatMastheadDate } from '../utils/formatters';
import { publicApi } from '../services/api';
import { getLanguageMeta } from '../i18n/languages';

const SIX_NAV_ITEMS = [
  {
    key: 'national',
    labelFallback: 'National',
    to: '/national',
    matchPrefixes: [
      '/national',
      '/category/india',
      '/category/politics',
      '/category/bihar',
      '/category/business',
      '/category/education',
      '/category/government-jobs',
      '/category/breaking-news',
    ],
  },
  {
    key: 'international',
    labelFallback: 'International',
    to: '/international',
    matchPrefixes: ['/international', '/category/world'],
  },
  {
    key: 'tech',
    labelFallback: 'Tech',
    to: '/tech',
    matchPrefixes: ['/tech', '/category/technology-ai', '/category/science'],
  },
  {
    key: 'sports',
    labelFallback: 'Sports',
    to: '/sports',
    matchPrefixes: ['/sports', '/category/sports'],
  },
  {
    key: 'services',
    labelFallback: 'Services',
    to: '/services',
    matchPrefixes: ['/services'],
  },
  {
    key: 'tools',
    labelFallback: 'Tools',
    to: '/tools',
    matchPrefixes: ['/tools'],
  },
];

export default function Navbar({ tickerArticles = [] }) {
  const { theme, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const currentLang = getLanguageMeta(i18n.language).code;
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [tickerItems, setTickerItems] = useState(tickerArticles);

  useEffect(() => {
    if (tickerArticles.length > 0) {
      setTickerItems(tickerArticles);
    }
  }, [tickerArticles]);

  useEffect(() => {
    let active = true;
    async function loadTicker() {
      if (tickerArticles.length > 0) return;
      try {
        const artRes = await publicApi.get('/articles', {
          params: { breaking: 'true', limit: 8, lang: currentLang },
        });
        if (active && artRes?.data?.articles?.length) {
          setTickerItems(artRes.data.articles);
        }
      } catch {
        // Ignore silently
      }
    }
    loadTicker();
    return () => {
      active = false;
    };
  }, [tickerArticles.length, currentLang]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setShowMobileSearch(false);
    setMobileMenuOpen(false);
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const isNavItemActive = (item) =>
    item.matchPrefixes.some((prefix) => location.pathname.startsWith(prefix));

  return (
    <header className="w-full bg-white dark:bg-[#0B0F19] border-b border-slate-200 dark:border-slate-800">
      {/* Top Utility Strip */}
      <div className="bg-slate-950 text-slate-300 text-xs">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0 truncate">
            <span className="font-mono text-[11px] text-slate-300 truncate">
              {formatMastheadDate()}
            </span>
            <span className="hidden md:inline text-slate-600">|</span>
            <span className="hidden md:inline text-[11px] text-slate-400 truncate">
              {t('nav.edition')}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <span className="hidden lg:inline text-[11px] text-emerald-400 font-medium">
              {t('nav.openAccess')}
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light or dark theme"
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium hover:bg-slate-800 text-slate-200 transition-colors"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span className="hidden sm:inline">{t('nav.light')}</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-slate-300" />
                  <span className="hidden sm:inline">{t('nav.dark')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Masthead */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden rounded-lg p-1.5 sm:p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex-shrink-0"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/" aria-label="ROZANA UPDATES Home" className="min-w-0 overflow-hidden flex-1">
              <BrandLogo size="md" showTagline />
            </Link>
          </div>

          {/* Search + Language Selector + Saved */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex items-center relative w-56 lg:w-72"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('nav.searchPlaceholder')}
                aria-label={t('nav.searchBtn')}
                className="w-full rounded-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-4 pr-10 py-1.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-pulse-red focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
              />
              <button
                type="submit"
                aria-label={t('nav.searchBtn')}
                className="absolute right-2.5 p-1 text-slate-500 hover:text-pulse-red"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>

            <div className="hidden sm:block">
              <LanguageSelector />
            </div>
            <div className="sm:hidden">
              <LanguageSelector compact />
            </div>

            <button
              type="button"
              onClick={() => setShowMobileSearch(!showMobileSearch)}
              aria-label={t('nav.searchBtn')}
              className="md:hidden rounded-lg p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Search className="h-5 w-5" />
            </button>

            <Link
              to="/saved"
              title={t('nav.saved')}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 px-2.5 sm:px-3.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-pulse-red transition-colors"
            >
              <Bookmark className="h-3.5 w-3.5 text-pulse-red" />
              <span className="hidden sm:inline">{t('nav.saved')}</span>
            </Link>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {showMobileSearch && (
          <form onSubmit={handleSearchSubmit} className="mt-3 md:hidden flex gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('nav.searchPlaceholder')}
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-sm focus:border-pulse-red focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-pulse-red px-4 py-2 text-sm font-bold text-white"
            >
              {t('nav.searchBtn')}
            </button>
          </form>
        )}
      </div>

      {/* Breaking News Ticker */}
      {tickerItems.length > 0 && (
        <div className="bg-slate-100 dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
          <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 flex items-center h-10 overflow-hidden">
            <span className="inline-flex items-center gap-1.5 rounded bg-pulse-red px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white flex-shrink-0 mr-4">
              <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
              {t('nav.breaking')}
            </span>
            <div className="np-ticker-container flex-1 overflow-hidden relative">
              <div className="np-ticker-track">
                {[...tickerItems, ...tickerItems].map((item, idx) => (
                  <Link
                    key={`${item._id || item.slug}-${idx}`}
                    to={`/article/${item.slug}`}
                    className="inline-flex items-center text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 hover:text-pulse-red dark:hover:text-red-400 whitespace-nowrap mr-10"
                  >
                    <span className="text-pulse-red font-bold mr-2">◆</span>
                    {item.title}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Primary Navigation Bar — Clean 6 Items, No Dropdowns or Scrollbars */}
      <nav
        aria-label="Primary navigation"
        className="hidden lg:block sticky top-0 z-40 bg-white/95 dark:bg-[#0B0F19]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
      >
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <ul className="flex items-center justify-center gap-3 xl:gap-6 py-2">
            {SIX_NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item);
              return (
                <li key={item.key}>
                  <Link
                    to={item.to}
                    className={`inline-block px-4 py-2 rounded-lg text-sm font-bold tracking-tight transition-colors ${
                      active
                        ? 'bg-pulse-red text-white shadow-sm'
                        : 'text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-pulse-red'
                    }`}
                  >
                    {t(`nav6.${item.key}`, { defaultValue: item.labelFallback })}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Mobile / Tablet Hamburger Navigation Drawer — Clean 6 Items */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-3"
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <span className="text-xs font-bold uppercase text-slate-500">{t('nav.language')}</span>
            <LanguageSelector />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SIX_NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item);
              return (
                <Link
                  key={item.key}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl border px-3.5 py-2.5 text-center font-serif text-sm font-extrabold transition-colors ${
                    active
                      ? 'border-pulse-red bg-pulse-red text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white hover:border-pulse-red'
                  }`}
                >
                  {t(`nav6.${item.key}`, { defaultValue: item.labelFallback })}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
