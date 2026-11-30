// Minimal i18n, same design as BaZi Academy: English source strings are the keys; other languages map them to
// translations (add www/js/i18n/<lang>-ui.js and register it in DICTS and LANGS). Only English ships for now.
const KEY = 'iching.lang';
export const LANGS = { en: 'English' };
const DICTS = {};

function stored() { try { const v = globalThis.localStorage?.getItem(KEY); return v && LANGS[v] ? v : null; } catch { return null; } }
function detect() {
  const s = stored(); if (s) return s;
  const code = String(globalThis.navigator?.languages?.[0] || globalThis.navigator?.language || 'en').toLowerCase().slice(0, 2);
  return LANGS[code] ? code : 'en';
}
export const lang = detect();
const navLang = String(globalThis.navigator?.language || '');
/** Locale for dates: the device locale if it matches the app language, else a default. */
export const LOCALE = navLang.toLowerCase().startsWith(lang) ? navLang : { en: 'en-GB' }[lang];
export const langSetting = () => stored() || 'auto';
export function setLang(v) {
  try { if (v === 'auto') globalThis.localStorage?.removeItem(KEY); else globalThis.localStorage?.setItem(KEY, v); } catch { /* ignore */ }
}
export const missing = new Set();
globalThis.__i18nMissing = missing; // read by the smoke test
/** Translate an English source string; {name} placeholders are filled from `vars`. */
export function t(s, vars) {
  let out = s;
  const dict = DICTS[lang];
  if (dict) { if (s in dict) out = dict[s]; else missing.add(s); }
  if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return out;
}
