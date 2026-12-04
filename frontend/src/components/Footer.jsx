import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BrandLogo from './BrandLogo';
import { ShieldCheck, Globe2, Rss } from 'lucide-react';

const FOOTER_CATEGORY_SLUGS = [
  'india',
  'breaking-news',
  'politics',
  'world',
  'bihar',
  'business',
  'technology-ai',
  'education',
  'government-jobs',
  'sports',
  'entertainment',
  'health',
  'science',
  'lifestyle',
];

export default function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t-4 border-pulse-red bg-slate-950 text-slate-300 mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
          <div className="md:col-span-4 space-y-4">
            <Link to="/" className="inline-block">
              <BrandLogo size="md" showTagline inverted />
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">{t('footer.about')}</p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-4 w-4 text-pulse-red" /> {t('footer.factChecked')}
              </span>
              <span className="inline-flex items-center gap-1">
                <Globe2 className="h-4 w-4 text-pulse-red" /> {t('footer.panIndia')}
              </span>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                <Rss className="h-4 w-4 text-pulse-red" /> {t('footer.sitemap')}
              </a>
            </div>
          </div>

          <div className="md:col-span-5">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {t('footer.desks')}
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-2.5 gap-x-4 text-sm">
              {FOOTER_CATEGORY_SLUGS.map((slug) => (
                <Link
                  key={slug}
                  to={`/category/${slug}`}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  {t(`categories.${slug}`)}
                </Link>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {t('footer.portalLinks')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/search" className="text-slate-400 hover:text-white transition-colors">
                  {t('footer.searchArchive')}
                </Link>
              </li>
              <li>
                <Link to="/live-wire" className="text-slate-400 hover:text-white transition-colors">
                  {t('footer.liveWire')}
                </Link>
              </li>
              <li>
                <Link to="/saved" className="text-slate-400 hover:text-white transition-colors">
                  {t('footer.savedStories')}
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 font-semibold text-red-400 hover:text-red-300 transition-colors"
                >
                  {t('footer.adminPortal')} →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>{t('footer.copyright', { year })}</p>
          <p>{t('footer.attribution')}</p>
        </div>
      </div>
    </footer>
  );
}
