import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import { publicApi } from '../services/api';

export default function NewsletterBox({ compact = false }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSubmitting(true);
    setStatus({ type: 'idle', message: '' });
    try {
      const { data } = await publicApi.post('/newsletter/subscribe', {
        email: email.trim(),
        name: name.trim(),
      });
      setStatus({ type: 'success', message: data.message });
      if (!data.alreadySubscribed) {
        setEmail('');
        setName('');
      }
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Unable to subscribe right now. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className={`rounded-xl border border-slate-200 dark:border-slate-800 ${
        compact
          ? 'bg-slate-50 dark:bg-slate-900 p-5'
          : 'bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-white p-6 sm:p-10'
      }`}
    >
      <div className={compact ? '' : 'max-w-3xl mx-auto text-center'}>
        <div
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider mb-3 ${
            compact
              ? 'bg-pulse-red/10 text-pulse-red'
              : 'bg-pulse-red/20 text-red-300 border border-red-500/30'
          }`}
        >
          <Mail className="h-3.5 w-3.5" /> {t('newsletter.badge')}
        </div>
        <h3
          className={`font-serif font-extrabold tracking-tight ${
            compact ? 'text-xl text-slate-900 dark:text-white' : 'text-2xl sm:text-3xl text-white'
          }`}
        >
          {t('newsletter.title')}
        </h3>
        <p
          className={`mt-2 text-sm ${
            compact ? 'text-slate-600 dark:text-slate-300' : 'text-slate-300'
          }`}
        >
          {t('newsletter.desc')}
        </p>

        <form
          onSubmit={handleSubmit}
          className={`mt-5 flex flex-col sm:flex-row gap-2.5 ${compact ? '' : 'max-w-xl mx-auto'}`}
        >
          {!compact && (
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('newsletter.namePlaceholder')}
              aria-label={t('newsletter.namePlaceholder')}
              className="w-full sm:w-44 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-pulse-red focus:outline-none"
            />
          )}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('newsletter.emailPlaceholder')}
            aria-label={t('newsletter.emailPlaceholder')}
            className={`flex-1 rounded-lg border px-3.5 py-2.5 text-sm focus:border-pulse-red focus:outline-none ${
              compact
                ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white'
                : 'border-slate-700 bg-slate-800/80 text-white placeholder-slate-400'
            }`}
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-pulse-red hover:bg-pulse-darkRed disabled:opacity-60 px-5 py-2.5 text-sm font-bold text-white transition-colors whitespace-nowrap"
          >
            {submitting ? t('newsletter.subscribing') : t('newsletter.subscribe')}
          </button>
        </form>

        {status.type === 'success' && (
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-500">
            <CheckCircle2 className="h-4 w-4" /> {status.message}
          </p>
        )}
        {status.type === 'error' && (
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-red-400">
            <AlertCircle className="h-4 w-4" /> {status.message}
          </p>
        )}
      </div>
    </section>
  );
}
