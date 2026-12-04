const { SUPPORTED_LANG_CODES, isSupportedLanguage } = require('../config/languages');

function getAvailableLanguages(article) {
  const orig = article.originalLanguage || 'en';
  const available = new Set([orig]);
  const translations = article.translations || {};

  for (const code of SUPPORTED_LANG_CODES) {
    const entry = translations[code];
    if (entry && entry.title && (entry.shortDescription || entry.content)) {
      available.add(code);
    }
  }
  return Array.from(available);
}

function getMissingLanguages(article) {
  const available = new Set(getAvailableLanguages(article));
  return SUPPORTED_LANG_CODES.filter((code) => !available.has(code));
}

/**
 * Returns a localized public representation of an article for `targetLang`.
 * Never fabricates translations: if no stored translation exists for `targetLang`,
 * returns the original language content with `translationAvailable: false`.
 */
function localizeArticle(article, requestedLang = 'en') {
  if (!article) return null;
  const lang = isSupportedLanguage(requestedLang) ? String(requestedLang).toLowerCase() : 'en';
  const originalLang = article.originalLanguage || 'en';
  const availableLanguages = getAvailableLanguages(article);
  const missingLanguages = SUPPORTED_LANG_CODES.filter((c) => !availableLanguages.includes(c));

  const baseCopy = { ...article };
  // Do not bloat list responses with every translation payload
  delete baseCopy.translations;

  if (lang === originalLang) {
    return {
      ...baseCopy,
      originalLanguage: originalLang,
      requestedLanguage: lang,
      activeLanguage: originalLang,
      isTranslated: false,
      translationAvailable: true,
      availableLanguages,
      missingLanguages,
    };
  }

  const tr = article.translations && article.translations[lang];
  if (tr && tr.title && (tr.shortDescription || tr.content)) {
    return {
      ...baseCopy,
      title: tr.title,
      shortDescription: tr.shortDescription || article.shortDescription,
      content: tr.content || article.content,
      seoTitle: tr.seoTitle || tr.title,
      seoDescription: tr.seoDescription || tr.shortDescription || article.seoDescription,
      originalLanguage: originalLang,
      requestedLanguage: lang,
      activeLanguage: lang,
      isTranslated: true,
      translationAvailable: true,
      translationMethod: tr.translationMethod || 'manual',
      availableLanguages,
      missingLanguages,
    };
  }

  return {
    ...baseCopy,
    originalLanguage: originalLang,
    requestedLanguage: lang,
    activeLanguage: originalLang,
    isTranslated: false,
    translationAvailable: false,
    availableLanguages,
    missingLanguages,
  };
}

module.exports = {
  getAvailableLanguages,
  getMissingLanguages,
  localizeArticle,
};
