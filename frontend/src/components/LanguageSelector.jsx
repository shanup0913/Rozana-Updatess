import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';
import { SUPPORTED_LANGUAGES, getLanguageMeta } from '../i18n/languages';

export default function LanguageSelector({ compact = false }) {
  const { i18n, t } = useTranslation();
  const activeMeta = getLanguageMeta(i18n.language);

  const handleChange = (e) => {
    i18n.changeLanguage(e.target.value);
  };

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-800 dark:text-slate-100">
      <Languages className="h-3.5 w-3.5 text-pulse-red flex-shrink-0" aria-hidden="true" />
      <label htmlFor={compact ? 'lang-select-compact' : 'lang-select'} className="sr-only">
        {t('nav.language')}
      </label>
      <select
        id={compact ? 'lang-select-compact' : 'lang-select'}
        value={activeMeta.code}
        onChange={handleChange}
        aria-label={t('nav.language')}
        className="bg-transparent text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer pr-1"
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option
            key={lang.code}
            value={lang.code}
            className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          >
            {compact ? lang.nativeName : `${lang.nativeName} (${lang.name})`}
          </option>
        ))}
      </select>
    </div>
  );
}
