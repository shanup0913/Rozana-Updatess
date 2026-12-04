export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', short: 'EN', dir: 'ltr' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', short: 'हिं', dir: 'ltr' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', short: 'বাং', dir: 'ltr' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', short: 'اردو', dir: 'rtl' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', short: 'म', dir: 'ltr' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', short: 'த', dir: 'ltr' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', short: 'తె', dir: 'ltr' },
];

export function getLanguageMeta(code) {
  const normalized = String(code || 'en').split('-')[0].toLowerCase();
  return SUPPORTED_LANGUAGES.find((l) => l.code === normalized) || SUPPORTED_LANGUAGES[0];
}
