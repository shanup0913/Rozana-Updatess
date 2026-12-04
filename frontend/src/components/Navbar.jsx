import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Search,
  Sun,
  Moon,
  Menu,
  X,
  Bookmark,
  Radio,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import LanguageSelector from './LanguageSelector';
import { useTheme } from '../context/ThemeContext';
import { formatMastheadDate } from '../utils/formatters';
import { publicApi } from '../services/api';
import { getLanguageMeta } from '../i18n/languages';

const DEFAULT_NAV_CATEGORIES = [
  { name: 'Home', slug: '' },
  { name: 'India', slug: 'india' },
  { name: 'Breaking News', slug: 'breaking-news' },
  { name: 'Politics', slug: 'politics' },
  { name: 'World', slug: 'world' },
  { name: 'Bihar', slug: 'bihar' },
  { name: 'Business', slug: 'business' },
  { name: 'Technology & AI', slug: 'technology-ai' },
  { name: 'Education', slug: 'education' },
  { name: 'Government Jobs', slug: 'government-jobs' },
  { name: 'Sports', slug: 'sports' },
  { name: 'Entertainment', slug: 'entertainment' },
  { name: 'Health', slug: 'health' },
  { name: 'Science', slug: 'science' },
  { name: 'Lifestyle', slug: 'lifestyle' },
];

export default function Navbar({ tickerArticles = [] }) {
  const { theme, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const currentLang = getLanguageMeta(i18n.language).code;
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [tickerItems, setTickerItems] = useState(tickerArticles);
  const [navCategories, setNavCategories] = useState(DEFAULT_NAV_CATEGORIES);

  useEffect(() => {
    if (tickerArticles.length > 0) {
      setTickerItems(tickerArticles);
    }
  }, [tickerArticles]);

  useEffect(() => {
    let active = true;
    async function loadNavAndTicker() {
      try {
        const [catRes, artRes] = await Promise.all([
          publicApi.get('/categories'),
          tickerArticles.length === 0
            ? publicApi.get('/articles', { params: { breaking: 'true', limit: 8, lang: currentLang } })
            : Promise.resolve(null),
        ]);
        if (!active) return;

        if (catRes.data?.categories?.length) {
          const dynamicCats = catRes.data.categories
            .filter((c) => c.showInNavbar !== false)
            .map((c) => ({ name: c.name, slug: c.slug }));
          setNavCategories([{ name: 'Home', slug: '' }, ...dynamicCats]);
        }

        if (artRes?.data?.articles?.length) {
          setTickerItems(artRes.data.articles);
        }
      } catch {
        // Keep defaults silently
      }
    }
    loadNavAndTicker();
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

  const getCategoryLabel = (cat) => {
    const key = cat.slug ? `categories.${cat.slug}` : 'categories.home';
    const translated = t(key);
    return translated === key ? cat.name : translated;
  };

  return (
    <header className="w-full bg-white dark:bg-[#0B0F19] border-b border-slate-200 dark:border-slate-800">
      {/* Top Utility Strip */}
      <div className="bg-slate-950 text-slate-300 text-xs">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0 truncate">
            <span className="font-mono text-[11px] text-slate-300 truncate">{formatMastheadDate()}</span>
            <span className="hidden md:inline text-slate-600">|</span>
            <span className="hidden md:inline text-[11px] text-slate-400 truncate">
              {t('nav.edition')}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <span className="hidden lg:inline text-[11px] text-emerald-400 font-medium">
              {t('nav.openAccess')}
            </span>
            <Link
              to="/live-wire"
              className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 hover:text-amber-200"
            >
              <Radio className="h-3 w-3" /> {t('nav.liveWire')}
            </Link>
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
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden rounded-lg p-1.5 sm:p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex-shrink-0"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/" aria-label="Rozana Update Home" className="min-w-0">
              <BrandLogo size="md" showTagline />
            </Link>
          </div>

          {/* Search + Language Selector + Saved Stories (Zero compulsory login!) */}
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

            {/* Visible Language Selector on Desktop & Mobile */}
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

      {/* Breaking News Scrolling Ticker */}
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

      {/* Sticky Category Navigation Bar */}
      <nav
        aria-label="Primary categories"
        className="sticky top-0 z-40 bg-white/95 dark:bg-[#0B0F19]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm"
      >
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <div className="flex items-center lg:flex-wrap lg:justify-between gap-1 overflow-x-auto no-scrollbar py-2">
            {navCategories.map((cat) => {
              const target = cat.slug ? `/category/${cat.slug}` : '/';
              return (
                <NavLink
                  key={cat.slug || 'home'}
                  to={target}
                  end={cat.slug === ''}
                  className={({ isActive }) =>
                    `px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-pulse-red text-white'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-pulse-red'
                    }`
                  }
                >
                  {getCategoryLabel(cat)}
                </NavLink>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">{t('nav.language')}</span>
            <LanguageSelector />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {navCategories.map((cat) => (
              <Link
                key={cat.slug || 'home'}
                to={cat.slug ? `/category/${cat.slug}` : '/'}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:border-pulse-red hover:text-pulse-red"
              >
                {getCategoryLabel(cat)}
              </Link>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <Link
              to="/live-wire"
              onClick={() => setMobileMenuOpen(false)}
              className="font-semibold text-amber-600 dark:text-amber-400"
            >
              {t('nav.liveWire')} →
            </Link>
            <Link
              to="/saved"
              onClick={() => setMobileMenuOpen(false)}
              className="font-semibold text-pulse-red"
            >
              {t('nav.saved')}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
