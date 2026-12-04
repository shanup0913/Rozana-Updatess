const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', dir: 'ltr' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', dir: 'ltr' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', dir: 'ltr' },
];

const SUPPORTED_LANG_CODES = SUPPORTED_LANGUAGES.map((l) => l.code);

function isSupportedLanguage(code) {
  return SUPPORTED_LANG_CODES.includes(String(code || '').toLowerCase());
}

function getLanguageMeta(code) {
  const normalized = String(code || 'en').toLowerCase();
  return SUPPORTED_LANGUAGES.find((l) => l.code === normalized) || SUPPORTED_LANGUAGES[0];
}

module.exports = {
  SUPPORTED_LANGUAGES,
  SUPPORTED_LANG_CODES,
  isSupportedLanguage,
  getLanguageMeta,
};
