/**
 * i18next configuration for ArogyaAI.
 * All translations are bundled locally (JSON files) so the app works fully
 * offline. No network calls are made for any UI string.
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'react-native-localize';

import en from './locales/en.json';
import hi from './locales/hi.json';
import bn from './locales/bn.json';
import te from './locales/te.json';
import mr from './locales/mr.json';
import ta from './locales/ta.json';
import gu from './locales/gu.json';
import kn from './locales/kn.json';
import ml from './locales/ml.json';
import or from './locales/or.json';
import pa from './locales/pa.json';

export const RESOURCES = {
  en: { translation: en },
  hi: { translation: hi },
  bn: { translation: bn },
  te: { translation: te },
  mr: { translation: mr },
  ta: { translation: ta },
  gu: { translation: gu },
  kn: { translation: kn },
  ml: { translation: ml },
  or: { translation: or },
  pa: { translation: pa },
};

// Map device languages to our supported locale codes.
const SUPPORTED = Object.keys(RESOURCES);
function detectInitialLanguage() {
  const locales = Localization.getLocales();
  if (Array.isArray(locales) && locales.length > 0) {
    for (const l of locales) {
      const code = (l.languageCode || '').toLowerCase();
      if (SUPPORTED.includes(code)) return code;
    }
  }
  return 'en';
}

// Persisted language preference (set by user in Settings / Language select).
let stored = null;
try {
  // AsyncStorage is read asynchronously elsewhere; we provide a sync fallback.
  stored = global.__AROGYA_LANG__ || null;
} catch (e) {
  stored = null;
}

i18n.use(initReactI18next).init({
  resources: RESOURCES,
  lng: stored || detectInitialLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  compatibilityJSON: 'v3',
  returnEmptyString: false,
  saveMissing: false,
});

export function setLanguage(code) {
  if (SUPPORTED.includes(code)) {
    global.__AROGYA_LANG__ = code;
    i18n.changeLanguage(code);
  }
}

export function getSupportedLanguages() {
  return SUPPORTED;
}

/**
 * Read a translation value that may be an OBJECT (e.g. the `recommendations`
 * blocks). Plain `t()` stringifies objects; this traverses the resource tree
 * by dot-path so callers get the real nested structure in the active language
 * (falls back to English).
 */
export function getResourceObject(lang, path) {
  const tree = (RESOURCES[lang] || RESOURCES.en).translation;
  const value = path.split('.').reduce((acc, k) => (acc == null ? acc : acc[k]), tree);
  if (value === undefined || value === null) {
    // English fallback
    const en = RESOURCES.en.translation;
    return path.split('.').reduce((acc, k) => (acc == null ? acc : acc[k]), en);
  }
  return value;
}

export default i18n;
