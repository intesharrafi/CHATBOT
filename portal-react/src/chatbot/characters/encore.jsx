import { has, hasAny, listJoin, norm, optionWords, without } from '../text.js';
import { MUSIC, CITIES, WHEN, TIERS, QUANTITIES, labelOf, nameOf } from './options.js';
import { ENCORE_TEXT, ARTISTS_BN, cityName, tierText } from './encore.text.js';
import { ConcertList, TicketTiers, TicketHold } from './ConcertResults.jsx';

const ENCORE_FACE = <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="currentColor"/><path d="M10.5 27v-3.5a13.5 13.5 0 0 1 27 0V27" stroke="#1b1720" strokeWidth="3.2" fill="none"/><rect x="7" y="24.5" width="7" height="11" rx="3.5" fill="#1b1720"/><rect x="34" y="24.5" width="7" height="11" rx="3.5" fill="#1b1720"/><circle cx="19" cy="26.5" r="3.4" fill="#fff"/><circle cx="29" cy="26.5" r="3.4" fill="#fff"/><circle cx="19.6" cy="27" r="1.7" fill="#1b1720"/><circle cx="29.6" cy="27" r="1.7" fill="#1b1720"/><path d="M19.5 33.5q4.5 3.6 9 0" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round"/><path d="M33 9.5v6.2a2 2 0 1 1-1.4-1.9V10.6l5-1.2v4.9a2 2 0 1 1-1.4-1.9" fill="#fff"/></svg>;

const T = ENCORE_TEXT;
const NUM_WORDS = {
  one: 1, single: 1, solo: 1, two: 2, couple: 2, pair: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  'এক': 1, 'দুই': 2, 'দু': 2, 'তিন': 3, 'চার': 4, 'পাঁচ': 5, 'ছয়': 6, 'সাত': 7, 'আট': 8, 'নয়': 9, 'দশ': 10,
  ekta: 1, ekti: 1, duita: 2, duta: 2, duto: 2, dui: 2, tinta: 3, tin: 3, charta: 4, char: 4, panchta: 5, pachta: 5, panch: 5,
};
// "2 tickets", "২টা টিকিট", "dui jon": a number that clearly counts tickets or people.
const QTY = new RegExp([
  '\\b(?:\\d{1,2}|one|two|three|four|five|couple of|pair of) (?:tickets?|people|persons?|seats?|of us)\\b',
  '\\b(?:\\d{1,2}|ekta|ekti|dui|duita|duta|tin|tinta|char|charta|panch|panchta) ?(?:ta|ti|to)? ?(?:tickets?|tiket|jon|seats?)\\b',
  '(?:\\d{1,2}|এক|দুই|দু|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ) ?(?:টা|টি|টো)? ?(?:টিকেট|টিকিট|জন|সিট|আসন)[^ ]*'.normalize('NFC'),
].join('|'), 'g');

// Words that carry no search meaning, so "ঢাকায় ২টা টিকিট লাগবে" isn't mistaken for an artist.
const FILLER = [
  'i', 'id', 'want', 'would', 'like', 'need', 'find', 'show', 'shows', 'me', 'get', 'to', 'in', 'at', 'for', 'a', 'the', 'of', 'please', 'looking', 'see', 'go',
  'ticket', 'tickets', 'concert', 'concerts', 'gig', 'gigs', 'live', 'music',
  'আমি', 'আমার', 'আমাকে', 'আমাদের', 'চাই', 'লাগবে', 'দরকার', 'টিকেট', 'টিকিট', 'কনসার্ট', 'গান', 'জন্য', 'জন্যে', 'দেখতে', 'শুনতে', 'যেতে',
  'দেখাও', 'দেখান', 'খুঁজছি', 'খুঁজে', 'দাও', 'দিন', 'আছে', 'মধ্যে', 'কোনো', 'একটা', 'একটি', 'কি', 'কী',
  'ami', 'amar', 'amake', 'chai', 'lagbe', 'dorkar', 'tiket', 'er', 'gaan', 'jonno', 'dekhte', 'shunte', 'jete', 'dekhao', 'khujchi', 'dao', 'ache', 'moddhe', 'kono',
];

function parseWhat(t) {
  const artist = Object.keys(ARTISTS_BN).find((k) => has(t, k));
  if (artist) return { value: { query: ARTISTS_BN[artist] }, loose: true };
  const g = MUSIC.filter((o) => !o.any && hasAny(t, optionWords(o))).map((o) => o.value.genres[0]);
  if (g.length) return { value: { genres: g } };
  if (hasAny(t, optionWords(MUSIC[MUSIC.length - 1]))) return { value: {} };

  // Only a city, a date or a number of tickets: any artist will do, and those answers are kept.
  const noQty = norm(t).replace(QTY, ' ');
  const rest = without(noQty, [...CITIES, ...WHEN].filter((o) => !o.any).flatMap(optionWords));
  if (rest !== norm(t).trim() && !without(rest, FILLER)) return { value: {} };

  const q = t.trim()
    .replace(/^(i(\s+want|\s+would like|’d like|'d like)?\s+(to\s+)?(see|watch|go to)?\s*|looking for\s+|show me\s+|find( me)?\s+|tickets?\s+(for|to)\s+|আমি\s+)/i, '')
    .replace(/(\s+(দেখতে|শুনতে|যেতে|চাই|লাগবে|খুঁজছি))+[\s।?!]*$/, '')
    .replace(/\s+(concerts?|tickets?|live|show|gig|কনসার্ট|কনসার্টের|টিকেট|টিকিট|গান)\s*$/i, '')
    .replace(/[\s।?!]+$/, '');
  return q.length > 1 && q.split(/\s+/).length <= 6 ? { value: { query: q }, loose: true } : null;
}

const tierName = (id, lang) => (id === 'all' || !id ? T[lang].allTypes : labelOf(TIERS.find((o) => o.value === id), lang));
const musicNames = (w, lang) => (w?.genres || []).map((g) => nameOf(g, lang));
const whoText = (w = {}, lang) => (w.query ? `“${w.query}”` : w.genres?.length ? listJoin(musicNames(w, lang), lang) : T[lang].anyArtist);
const concertSummary = (a, lang) => [
  whoText(a.what, lang),
  a.city === 'any' ? T[lang].anyCity : cityName(a.city, lang),
  labelOf(WHEN.find((o) => o.value === a.when), lang).toLowerCase(),
  tierName(a.tier, lang),
  T[lang].tickets(a.qty),
].join(' · ');

const TIER_QUESTION = /\b(ticket types?|tiers?|difference|differences|compare|what.{0,20}(premium|basic|normal)|premium|basic|normal|vip|prices?|cost|refunds?|cancel(lation)?)\b/i;
const TIER_WORDS = ['টিকিটের ধরন', 'টিকেটের ধরন', 'পার্থক্য', 'তুলনা', 'দাম', 'রিফান্ড', 'টাকা ফেরত', 'বাতিল', 'প্রিমিয়াম', 'বেসিক', 'নরমাল', 'ভিআইপি',
  'dam', 'dam koto', 'koto taka', 'tulona', 'parthokko'];
const KEYWORDS = ['কনসার্ট', 'টিকেট', 'টিকিট', 'গান', 'ব্যান্ড', 'শিল্পী', 'গায়ক', 'গায়িকা', 'উৎসব', 'প্রিমিয়াম', 'ভিআইপি', 'tiket', 'gaan', 'gaaner', 'shilpi'];

export const encore = {
  id: 'tickets',
  name: 'Encore',
  color: '#2b50e0',
  avatar: ENCORE_FACE,
  text: T,
  isAbout: (t) => /\b(concerts?|tickets?|gigs?|live music|bands?|festivals?|singers?|artists?|tour|premium|vip)\b/i.test(t) || hasAny(t, KEYWORDS),

  steps: [
    { key: 'what', options: MUSIC, parse: parseWhat, ack: (v, lang) => T[lang].steps.what.ack(v.query, musicNames(v, lang)) },
    { key: 'city', options: CITIES },
    { key: 'when', options: WHEN },
    {
      key: 'tier',
      options: TIERS,
      before: async (api, lang) => [T[lang].steps.tier.before, { kind: 'tiers', tiers: await api.getTicketTiers() }],
    },
    {
      key: 'qty',
      options: QUANTITIES,
      carryTest: (t) => norm(t).search(QTY) >= 0,
      parse: (t) => {
        const d = t.match(/\b(\d{1,2})(?!\d)/);
        let n = d ? +d[1] : null;
        if (n == null) {
          const w = Object.keys(NUM_WORDS).find((k) => has(t, k));
          if (w) n = NUM_WORDS[w];
        }
        return n >= 1 && n <= 10 ? { value: n } : null;
      },
    },
  ],

  searching: (a, lang) => T[lang].searching(concertSummary(a, lang)),
  search: (a, api) => api.searchConcerts({
    query: a.what?.query || '', genres: a.what?.genres || [], city: a.city, withinDays: a.when,
  }),
  present: (res, a, lang) => {
    if (!res.items.length) return T[lang].none(whoText(a.what, lang));
    const out = [
      res.relaxed.length ? T[lang].relaxed(res.relaxed) : T[lang].found(res.total),
      { kind: 'concerts', items: res.items, tier: a.tier, qty: a.qty },
    ];
    if (a.tier !== 'all') {
      const short = res.items.filter((c) => c.tiers.find((t) => t.id === a.tier).left < a.qty);
      if (short.length) out.push(T[lang].short(a.qty, tierName(a.tier, lang), short.map((c) => c.artist)));
    }
    out.push(T[lang].after(a.qty));
    return out;
  },
  doneChips: (lang) => [
    { label: T[lang].compare, action: 'act:tiers' },
    { label: T[lang].findMovie, action: 'switch:movies', kind: 'alt' },
  ],
  commands: [{ test: (t) => TIER_QUESTION.test(t) || hasAny(t, TIER_WORDS), action: 'tiers' }],

  actions: {
    async tiers(_, x) {
      x.user(T[x.lang].compare);
      return [T[x.lang].tiersLead, { kind: 'tiers', tiers: await x.api.getTicketTiers() }];
    },
    async reserve(arg, x) {
      const [cid, tier, qty] = String(arg).split('|');
      const c = await x.api.getConcert(cid);
      const t = c && c.tiers.find((y) => y.id === tier);
      if (!t) return T[x.lang].gone;
      x.user(T[x.lang].userReserve(qty, tierText(t, x.lang).name, c.artist));
      const r = await x.api.holdTickets({ concertId: cid, tier, qty: Number(qty) });
      if (!r.ok) return T[x.lang].holdFailed(r);
      return [{ kind: 'hold', hold: { ...r, tier } }, T[x.lang].afterHold];
    },
  },

  // Which component shows each kind of result.
  renderers: { concerts: ConcertList, tiers: TicketTiers, hold: TicketHold },
};
