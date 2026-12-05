import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LiveNewsWire from '../components/LiveNewsWire';

export default function LiveWirePage() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-white dark:bg-[#0B0F19]">
      <Helmet>
        <title>{t('nav.liveWire')} | ROZANA UPDATES</title>
      </Helmet>

      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="border-b-2 border-slate-900 dark:border-slate-100 pb-4">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            {t('nav.liveWire')}
          </span>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-black text-slate-950 dark:text-white">
            India & World Live News API Wire
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
            Real-time syndicated headlines fetched via third-party news APIs (GNews / NewsAPI). All
            stories here are clearly attributed to their originating newsrooms and open directly on the
            original publisher&apos;s website.
          </p>
        </div>

        <LiveNewsWire limit={12} />
      </main>

      <Footer />
    </div>
  );
}
