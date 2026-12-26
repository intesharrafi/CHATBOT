import { has, listJoin } from '../text.js';
import { opt, ANY_WORDS } from './options.js';
import { ConcertList, TicketTiers, TicketHold } from './ConcertResults.jsx';

const ENCORE_FACE = <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="currentColor"/><path d="M10.5 27v-3.5a13.5 13.5 0 0 1 27 0V27" stroke="#1b1720" strokeWidth="3.2" fill="none"/><rect x="7" y="24.5" width="7" height="11" rx="3.5" fill="#1b1720"/><rect x="34" y="24.5" width="7" height="11" rx="3.5" fill="#1b1720"/><circle cx="19" cy="26.5" r="3.4" fill="#fff"/><circle cx="29" cy="26.5" r="3.4" fill="#fff"/><circle cx="19.6" cy="27" r="1.7" fill="#1b1720"/><circle cx="29.6" cy="27" r="1.7" fill="#1b1720"/><path d="M19.5 33.5q4.5 3.6 9 0" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round"/><path d="M33 9.5v6.2a2 2 0 1 1-1.4-1.9V10.6l5-1.2v4.9a2 2 0 1 1-1.4-1.9" fill="#fff"/></svg>;

const MUSIC = [
  opt('Rock', { genres: ['Rock'] }, ['rock', 'metal', 'alternative', 'guitar']),
  opt('Pop', { genres: ['Pop'] }, ['pop']),
  opt('Jazz', { genres: ['Jazz'] }, ['jazz', 'blues', 'swing']),
  opt('Classical', { genres: ['Classical'] }, ['classical', 'orchestra', 'raga', 'instrumental', 'quartet', 'sitar']),
  opt('Folk', { genres: ['Folk'] }, ['folk', 'baul', 'lalon', 'acoustic']),
  opt('Hip-hop', { genres: ['Hip-hop'] }, ['hip-hop', 'hip hop', 'hiphop', 'rap', 'rapper']),
  opt('EDM', { genres: ['EDM'] }, ['edm', 'electronic', 'dj', 'techno', 'house', 'dance', 'rave']),
  opt('Anything', {}, ['surprise', 'any concert', 'any artist', ...ANY_WORDS], { any: true }),
];
const CITIES = [
  opt('Dhaka', 'Dhaka', ['dhaka', 'dac']),
  opt('Chattogram', 'Chattogram', ['chattogram', 'chittagong', 'ctg']),
  opt('Sylhet', 'Sylhet', ['sylhet']),
  opt('Khulna', 'Khulna', ['khulna']),
  opt('Anywhere', 'any', ['anywhere', 'any city', 'all cities', ...ANY_WORDS], { any: true }),
];
const WHEN = [
  opt('This week', 7, ['week', 'this week', 'weekend', 'soon', 'tonight', 'today', 'tomorrow', 'asap']),
  opt('This month', 30, ['month', 'this month', 'few weeks', 'couple of weeks']),
  opt('Next 3 months', 90, ['3 months', 'three months', 'next month', 'next months', 'later', 'quarter']),
  opt('Any time', 0, ['anytime', 'any time', 'whenever', 'any date', ...ANY_WORDS], { any: true }),
];
const TIER_OPTS = [
  opt('Basic', 'basic', ['basic', 'cheap', 'cheapest', 'budget', 'standing', 'general', 'low cost', 'economy']),
  opt('Normal', 'normal', ['normal', 'standard', 'regular', 'seated', 'seat', 'mid', 'middle']),
  opt('Premium', 'premium', ['premium', 'vip', 'front row', 'front section', 'luxury']),
  opt('Show all types', 'all', ['all', 'all types', 'compare', 'show all', 'not sure', 'dont know', 'any', 'either', 'every'], { any: true }),
];
const NUM_WORDS = { one: 1, single: 1, solo: 1, two: 2, couple: 2, pair: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const TIER_NAME = { basic: 'Basic', normal: 'Normal', premium: 'Premium', all: 'all ticket types' };

const whoText = (w = {}) => (w.query ? `“${w.query}”` : w.genres?.length ? listJoin(w.genres) : 'any artist');
const whenText = (d) => (WHEN.find((o) => o.value === d)?.label || 'Any time').toLowerCase();
const concertSummary = (a) => [
  whoText(a.what),
  a.city === 'any' ? 'any city' : a.city,
  whenText(a.when),
  TIER_NAME[a.tier] || 'all ticket types',
  `${a.qty} ${a.qty === 1 ? 'ticket' : 'tickets'}`,
].join(' · ');

export const encore = {
  id: 'tickets',
  name: 'Encore',
  role: 'Concert ticket agent',
  section: 'Concerts',
  color: '#2b50e0',
  avatar: ENCORE_FACE,
  blurb: 'Tell Encore who you want to see and it checks live ticket stock, ticket types and prices.',
  placeholder: 'Type an artist, genre or city…',
  keywords: /\b(concerts?|tickets?|gigs?|live music|bands?|festivals?|singers?|artists?|tour|premium|vip)\b/i,
  intro: [
    'Hey, I’m **Encore**. I look after concert tickets here.',
    'Tell me who you want to see and where. I’ll check what’s on sale, how many seats are left, and the price of each ticket type.',
  ],
  help: 'I find concerts by **artist or genre**, **city** and **date**, then show prices and seats left for **Basic**, **Normal** and **Premium** tickets. Ask “what’s the difference between ticket types?” any time.',
  restartLine: 'Fresh start. Who do you want to see?',
  fallback: 'Type an artist, genre or city and I’ll search again, or ask me to **compare ticket types**.',

  steps: [
    {
      key: 'what',
      options: MUSIC,
      example: 'Nagorik Band or jazz',
      ask: 'Who or what do you want to see live? Type an artist’s name, or pick a genre.',
      parse: (t) => {
        const g = MUSIC.filter((o) => !o.any && [o.label, ...o.syn].some((p) => has(t, p))).map((o) => o.value.genres[0]);
        if (g.length) return { value: { genres: g } };
        if (MUSIC[MUSIC.length - 1].syn.some((p) => has(t, p))) return { value: {} };
        const q = t.trim()
          .replace(/^(i(\s+want|\s+would like|’d like|'d like)?\s+(to\s+)?(see|watch|go to)?\s*|looking for\s+|show me\s+|find( me)?\s+|tickets?\s+(for|to)\s+)/i, '')
          .replace(/\s+(concerts?|tickets?|live|show|gig)\s*$/i, '')
          .trim();
        return q.length > 1 && q.split(/\s+/).length <= 6 ? { value: { query: q }, loose: true } : null;
      },
      ack: (v) => (v.query ? `Looking for “${v.query}”. Got it.` : v.genres?.length ? `${listJoin(v.genres)} it is.` : 'Anything goes. Fun.'),
    },
    {
      key: 'city',
      options: CITIES,
      example: 'Dhaka',
      ask: 'Which city?',
    },
    {
      key: 'when',
      options: WHEN,
      example: 'this weekend',
      ask: 'When would you like to go?',
    },
    {
      key: 'tier',
      options: TIER_OPTS,
      example: 'Premium',
      before: async (_, api) => [
        'Before you choose, here’s what each ticket type includes:',
        { kind: 'tiers', tiers: await api.getTicketTiers() },
      ],
      ask: 'Which ticket type suits you?',
    },
    {
      key: 'qty',
      options: [opt('1', 1, ['just me', 'myself', 'only me']), opt('2', 2, ['me and', 'for us', 'both of us']), opt('3', 3), opt('4', 4, ['family'])],
      example: '2 tickets',
      ask: 'And how many tickets?',
      retry: 'You can book 1 to 10 tickets at a time. How many do you need?',
      carryTest: /\b(\d{1,2}|one|two|three|four|five|couple of|pair of)\s+(tickets?|people|persons?|seats?|of us)\b/i,
      parse: (t) => {
        const d = t.match(/\b(\d{1,2})\b/);
        let n = d ? +d[1] : null;
        if (n == null) {
          const w = Object.keys(NUM_WORDS).find((k) => has(t, k));
          if (w) n = NUM_WORDS[w];
        }
        return n >= 1 && n <= 10 ? { value: n } : null;
      },
    },
  ],

  searching: (a) => `Checking live ticket stock for **${concertSummary(a)}**…`,
  search: (a, api) => api.searchConcerts({
    query: a.what?.query || '', genres: a.what?.genres || [], city: a.city, withinDays: a.when,
  }),
  present: (res, a) => {
    if (!res.items.length) {
      return `No upcoming concerts match ${whoText(a.what)}. Try another artist or genre, or tap **New search**.`;
    }
    const out = [
      res.relaxed.length
        ? `No exact match, so I widened the **${listJoin(res.relaxed)}**. Here’s what’s on sale:`
        : `Found **${res.total}** ${res.total === 1 ? 'concert' : 'concerts'} with tickets available to book:`,
      { kind: 'concerts', items: res.items, tier: a.tier, qty: a.qty },
    ];
    if (a.tier !== 'all') {
      const short = res.items.filter((c) => c.tiers.find((t) => t.id === a.tier).left < a.qty);
      if (short.length) {
        out.push(`Heads up: there aren’t ${a.qty === 1 ? 'any' : 'enough'} **${TIER_NAME[a.tier]}** tickets left for ${listJoin(short.map((c) => c.artist))}. The other ticket types are shown so you can switch.`);
      }
    }
    out.push(`Prices are per ticket${a.qty > 1 ? `, with the total for ${a.qty}` : ''}. Tap **Reserve** to hold seats for 10 minutes.`);
    return out;
  },
  doneChips: () => [
    { label: 'New search', action: 'restart' },
    { label: 'Compare ticket types', action: 'act:tiers' },
    { label: 'Find a movie', action: 'switch:movies', kind: 'alt' },
  ],
  commands: [
    { test: /\b(ticket types?|tiers?|difference|differences|compare|what.{0,20}(premium|basic|normal)|premium|basic|normal|vip|prices?|cost|refunds?|cancel(lation)?)\b/i, action: 'tiers' },
  ],

  actions: {
    async tiers(_, x) {
      x.user('Compare ticket types');
      return ['Here’s how our ticket types compare:', { kind: 'tiers', tiers: await x.api.getTicketTiers() }];
    },
    async reserve(arg, x) {
      const [cid, tier, qty] = String(arg).split('|');
      const c = await x.api.getConcert(cid);
      const t = c && c.tiers.find((y) => y.id === tier);
      if (!t) return 'That concert is no longer listed.';
      x.user(`Reserve ${qty} × ${t.name} for ${c.artist}`);
      const r = await x.api.holdTickets({ concertId: cid, tier, qty: Number(qty) });
      if (!r.ok) return `Sorry, I couldn’t hold those. ${r.message}`;
      return [{ kind: 'hold', hold: r }, 'Anything else? I can find another concert, or Reel can find you a movie for the night before.'];
    },
  },

  // Which component shows each kind of result.
  renderers: { concerts: ConcertList, tiers: TicketTiers, hold: TicketHold },
};
