// Small helpers for understanding what the user typed and for formatting text.
export const norm = (s) => ' ' + String(s ?? '').toLowerCase()
  .replace(/[’']/g, '')
  .replace(/\.(?!\d)/g, ' ')
  .replace(/[^a-z0-9+\-.\s]/g, ' ')
  .replace(/\s+/g, ' ').trim() + ' ';
export const has = (text, phrase) => norm(text).includes(norm(phrase));
export const matchOptions = (text, options) =>
  options.filter((o) => [o.label, ...(o.syn || [])].some((p) => has(text, p)));

export const listJoin = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
export const fmtTaka = (n) => '৳' + Number(n).toLocaleString('en-IN');
export const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export const fmtTime = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
