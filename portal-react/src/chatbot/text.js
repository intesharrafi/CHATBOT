// Small helpers for understanding what the user typed and for formatting text.

// ০-৯ → 0-9 and back again.
export const enDigits = (s) => String(s ?? '').replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));
export const bnDigits = (s) => String(s ?? '').replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
export const num = (n, lang) => (lang === 'bn' ? bnDigits(n) : String(n));

// Same letters, same spelling: lower case, ASCII digits, no punctuation.
// NFC and removing joiners matter for Bangla, where one word can be typed in several ways.
export const norm = (s) => ' ' + enDigits(s).normalize('NFC').toLowerCase()
  .replace(/[’'\u200c\u200d]/g, '')
  .replace(/\.(?!\d)/g, ' ')
  .replace(/[^a-z0-9\u0980-\u09ff+\-.\s]/g, ' ')
  .replace(/\s+/g, ' ').trim() + ' ';

export const isBangla = (s) => /[\u0985-\u09b9]/.test(s);

// Bangla adds endings to words (ঢাকা → ঢাকায়, হাসি → হাসির), so a Bangla phrase also matches with these.
const ENDINGS = 'র|এর|ের|ে|য়|য়ে|য়ের|তে|এ|কে|দের|টা|টি|টো|টার|টির|গুলো|গুলোর|জন|জনের'.normalize('NFC');
const cache = new Map();
function phraseRegex(phrase) {
  if (!cache.has(phrase)) {
    const p = norm(phrase).trim().replace(/[.+\-]/g, '\\$&');
    cache.set(phrase, p && new RegExp(` ${p}${isBangla(p) ? `(?:${ENDINGS})?[ইও]?` : ''}(?= )`, 'g'));
  }
  return cache.get(phrase);
}
export const has = (text, phrase) => {
  const re = phraseRegex(phrase);
  return !!re && norm(text).search(re) >= 0;
};
export const hasAny = (text, phrases) => phrases.some((p) => has(text, p));
// The text without these phrases; '' if nothing else was said.
export const without = (text, phrases) => [...phrases].sort((a, b) => b.length - a.length)
  .reduce((t, p) => (phraseRegex(p) ? t.replace(phraseRegex(p), '') : t), norm(text)).trim();
// True when the whole message is one of these phrases.
export const isOnly = (text, phrases) => phrases.some((p) => norm(p) === norm(text));

export const optionWords = (o) => [o.label, o.bn, ...(o.syn || [])].filter(Boolean);
export const matchOptions = (text, options) => options.filter((o) => hasAny(text, optionWords(o)));

export const listJoin = (a, lang = 'en') =>
  (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (lang === 'bn' ? ' ও ' : ' and ') + a[a.length - 1]);
export const fmtTaka = (n, lang = 'en') => '৳' + num(Number(n).toLocaleString('en-IN'), lang);
export const fmtDate = (iso, lang = 'en') =>
  new Date(iso).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export function fmtTime(iso, lang = 'en') {
  const d = new Date(iso);
  if (lang !== 'bn') return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const h = d.getHours();
  const part = h < 4 ? 'রাত' : h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকেল' : h < 20 ? 'সন্ধ্যা' : 'রাত';
  return `${part} ${bnDigits(`${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`)}`;
}
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
