import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BrandLogo from './BrandLogo';
import { ShieldCheck, Globe2, Rss } from 'lucide-react';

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

          <div className="md:col-span-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              News Sections &amp; Creative Services
            </h4>
            <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
              <Link to="/national" className="text-slate-400 hover:text-white">
                {t('nav6.national', { defaultValue: 'National' })}
              </Link>
              <Link to="/international" className="text-slate-400 hover:text-white">
                {t('nav6.international', { defaultValue: 'International' })}
              </Link>
              <Link to="/tech" className="text-slate-400 hover:text-white">
                {t('nav6.tech', { defaultValue: 'Tech' })}
              </Link>
              <Link to="/sports" className="text-slate-400 hover:text-white">
                {t('nav6.sports', { defaultValue: 'Sports' })}
              </Link>
              <Link to="/services/graphic-design" className="text-slate-400 hover:text-white">
                Graphic Design
              </Link>
              <Link to="/services/script-writing" className="text-slate-400 hover:text-white">
                Script Writing
              </Link>
              <Link to="/services/proper-use-of-ai-tools" className="text-slate-400 hover:text-white">
                Proper Use of AI Tools
              </Link>
              <Link to="/services/video-editing" className="text-slate-400 hover:text-white">
                Video Editing
              </Link>
            </div>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              Digital Tools &amp; Portal
            </h4>
            <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
              <Link to="/tools/ai-prompt-generator" className="text-slate-400 hover:text-white">
                AI Prompt Generator
              </Link>
              <Link to="/tools/word-counter" className="text-slate-400 hover:text-white">
                Word Counter
              </Link>
              <Link to="/tools/character-counter" className="text-slate-400 hover:text-white">
                Character Counter
              </Link>
              <Link to="/tools/image-resizer" className="text-slate-400 hover:text-white">
                {t('services.imageResizer')}
              </Link>
              <Link to="/tools/pdf-generator" className="text-slate-400 hover:text-white">
                {t('services.pdfGenerator')}
              </Link>
              <Link to="/tools/pdf-resizer" className="text-slate-400 hover:text-white">
                {t('services.pdfResizer')}
              </Link>
              <Link to="/saved" className="text-slate-400 hover:text-white">
                {t('footer.savedStories')}
              </Link>
              <Link
                to="/admin/login"
                className="font-semibold text-red-400 hover:text-red-300"
              >
                {t('footer.adminPortal')} →
              </Link>
            </div>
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
