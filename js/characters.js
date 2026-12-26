/*
 * Chat bot characters. Each one handles one section of the portal.
 *
 * To add a section (say, "Events"), copy one of the objects below, change its
 * steps, search() and present(), add any renderers its results need, and call
 * PortalChatbot.registerCharacter(def). Nothing in chatbot.js needs to change.
 */
(function () {
  'use strict';

  const { esc, icon, has, listJoin, fmtTaka, fmtDate, fmtTime } = window.PortalChatbot.helpers;
  const opt = (label, value, syn = [], extra = {}) => ({ label, value, syn, ...extra });
  const ANY_WORDS = ['any', 'anything', 'all', 'no preference', 'dont mind', 'dont care', 'doesnt matter', 'whatever', 'either'];
  const runtime = (min) => `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`;
  const btn = (act, arg, label, ico, solid) =>
    `<button type="button" class="pcb-btn${solid ? ' is-solid' : ''}" data-act="${esc(act)}" data-arg="${esc(arg)}">${ico ? icon(ico) : ''}${esc(label)}</button>`;

  /* ================================================================= REEL */

  const REEL_FACE = `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="currentColor"/><path d="M9 13.5h30v6.5H9z" fill="#1b1720"/><path d="M13 13.5l4 6.5M20.5 13.5l4 6.5M28 13.5l4 6.5M35.5 13.5l3.5 5.7" stroke="#fff" stroke-width="2.4"/><circle cx="17.5" cy="28.5" r="3.6" fill="#fff"/><circle cx="30.5" cy="28.5" r="3.6" fill="#fff"/><circle cx="18.3" cy="29" r="1.8" fill="#1b1720"/><circle cx="31.3" cy="29" r="1.8" fill="#1b1720"/><path d="M18.5 35.5q5.5 4 11 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`;

  const GENRES = [
    opt('Action', 'Action', ['action', 'fight', 'fighting', 'explosions', 'adrenaline', 'action packed', 'chase']),
    opt('Comedy', 'Comedy', ['comedy', 'funny', 'laugh', 'laughs', 'hilarious', 'fun', 'light hearted', 'lighthearted']),
    opt('Drama', 'Drama', ['drama', 'emotional', 'serious', 'moving', 'cry', 'deep']),
    opt('Sci-Fi', 'Sci-Fi', ['sci-fi', 'sci fi', 'scifi', 'science fiction', 'space', 'future', 'futuristic', 'aliens']),
    opt('Horror', 'Horror', ['horror', 'scary', 'spooky', 'ghost', 'ghosts', 'creepy', 'haunted', 'terrifying']),
    opt('Romance', 'Romance', ['romance', 'romantic', 'love', 'love story', 'date night', 'rom com', 'romcom']),
    opt('Thriller', 'Thriller', ['thriller', 'suspense', 'mystery', 'crime', 'tense', 'twist', 'detective']),
    opt('Animation', 'Animation', ['animation', 'animated', 'cartoon', 'kids', 'family', 'children']),
    opt('Surprise me', 'any', ['surprise', 'surprise me', ...ANY_WORDS], { any: true }),
  ];
  const LANGS = [
    opt('English', 'English', ['english', 'hollywood']),
    opt('Bangla', 'Bangla', ['bangla', 'bengali', 'bangladeshi', 'dhallywood']),
    opt('Hindi', 'Hindi', ['hindi', 'bollywood']),
    opt('Korean', 'Korean', ['korean', 'k-drama', 'kdrama', 'k drama', 'k-movie']),
    opt('Any language', 'any', ANY_WORDS, { any: true }),
  ];
  const RATINGS = [
    opt('Any rating', 0, ANY_WORDS),
    opt('7+ good', 7, ['good', 'decent', 'solid', 'above average']),
    opt('8+ top rated', 8, ['top', 'top rated', 'best', 'great', 'excellent', 'highly rated', 'must watch', 'only the best']),
  ];

  const movieSummary = (a) => [
    a.genres?.length ? listJoin(a.genres) : 'any genre',
    a.language === 'any' ? 'any language' : a.language,
    a.rating ? `${a.rating}+ rating` : 'any rating',
  ].join(' · ');

  function movieCard(mv) {
    const inCinema = mv.availability === 'cinema';
    return `<article class="pcb-mv">
      <div class="pcb-poster" style="--a:${esc(mv.colors[0])};--b:${esc(mv.colors[1])}"><span>${esc(mv.title.replace(/^the\s+/i, '')[0])}</span></div>
      <div class="pcb-mv-body">
        <h4>${esc(mv.title)}</h4>
        <p class="pcb-meta">${esc(mv.year)} · ${runtime(mv.runtime)} · ${esc(mv.language)}</p>
        <p class="pcb-tags">
          <span class="pcb-rate">${icon('star')}${esc(mv.rating.toFixed(1))}</span>
          <span class="pcb-avail${inCinema ? ' is-cinema' : ''}">${inCinema ? 'In cinemas' : 'Streaming'}</span>
          ${mv.genres.map((g) => `<span class="pcb-tag">${esc(g)}</span>`).join('')}
        </p>
        <p class="pcb-syn">${esc(mv.synopsis)}</p>
        <p class="pcb-acts">
          ${btn('download', mv.id, 'Download', 'download', true)}
          ${inCinema ? btn('showtimes', mv.id, 'Showtimes', 'clock') : btn('watch', mv.id, 'Watch now', 'play')}
          ${btn('similar', mv.id, 'More like this')}
        </p>
      </div>
    </article>`;
  }

  // Clicks a temporary link so the browser saves the file.
  function startDownload(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function moviesReply(api, criteria, lead) {
    const res = await api.searchMovies(criteria);
    if (!res.items.length) return 'Nothing in the catalogue matches that. Try another genre?';
    return [lead(res), { kind: 'movies', items: res.items }];
  }

  const reel = {
    id: 'movies',
    name: 'Reel',
    role: 'Movie guide',
    section: 'Movies',
    color: '#d62839',
    avatar: REEL_FACE,
    blurb: 'Tell Reel your favourite genres and it picks matching movies from the portal for you to download.',
    placeholder: 'Describe a movie mood, e.g. “something scary”',
    keywords: /\b(movies?|films?|cinemas?|watch|showtimes?|trailer|series|downloads?)\b/i,
    intro: [
      'Hi, I’m **Reel**, the movie guide for this portal.',
      'Answer three quick questions and I’ll search the catalogue for movies you’ll like.',
    ],
    help: 'I find movies by **genre**, **language** and **rating**. You can tap the options or type something like “a funny Bangla movie”.',
    restartLine: 'Fresh start. Let’s find another movie.',
    fallback: 'Tell me another genre, like “thriller” or “something funny”, and I’ll search again. Or tap **New search**.',

    steps: [
      {
        key: 'genres',
        multi: true,
        options: GENRES,
        example: 'something funny or scary',
        ask: 'What are you in the mood for? Pick one or more genres and tap **Continue**, or just describe it.',
        ack: (v) => (v.length ? `${listJoin(v)}. Good call.` : 'Open to anything. I like it.'),
      },
      {
        key: 'language',
        options: LANGS,
        example: 'Bangla',
        ask: 'Any language preference?',
      },
      {
        key: 'rating',
        options: RATINGS,
        example: '7.5 or higher',
        ask: 'Last one: how picky are we about ratings?',
        autofill: false,
        parse: (t) => {
          const m = t.match(/(\d+(?:\.\d+)?)/);
          return m && +m[1] >= 1 && +m[1] <= 10 ? { value: +m[1] } : null;
        },
      },
    ],

    searching: (a) => `Searching the movie catalogue for **${movieSummary(a)}**…`,
    search: (a, api) => api.searchMovies({ genres: a.genres, language: a.language, minRating: a.rating }),
    present: (res, a) => {
      if (!res.items.length) return 'I couldn’t find a match in the catalogue. Try a different genre?';
      const lead = res.relaxed.length
        ? `Nothing matched everything exactly, so I relaxed the **${listJoin(res.relaxed)}**. Here are the closest picks:`
        : `I found **${res.total}** ${res.total === 1 ? 'movie' : 'movies'} for ${movieSummary(a)}. Best match first:`;
      return [lead, { kind: 'movies', items: res.items }, 'Tap **Download** on the movie you choose, or **More like this** to keep exploring.'];
    },
    doneChips: () => [
      { label: 'New search', action: 'restart' },
      { label: 'Only in cinemas', action: 'act:cinemas' },
      { label: 'Concert tickets', action: 'switch:tickets', kind: 'alt' },
    ],
    commands: [
      { test: /\bdownload\b/i, action: 'download' },
      { test: /\b(in cinemas?|now showing|playing now|in theaters?|on big screen)\b/i, action: 'cinemas' },
    ],

    actions: {
      async showtimes(id, x) {
        const m = await x.api.getMovie(id);
        if (!m) return 'That movie is no longer listed.';
        x.user(`Showtimes for ${m.title}`);
        return [{ kind: 'showtimes', movie: { id: m.id, title: m.title, cinema: m.cinema }, days: m.days }];
      },
      async watch(id, x) {
        const m = await x.api.getMovie(id);
        if (!m) return 'That movie is no longer listed.';
        x.user(`Watch ${m.title}`);
        if (!m.streamUrl) return 'Watching needs the movie server, which isn’t running right now.';
        return { kind: 'video', title: m.title, url: m.streamUrl };
      },
      async download(id, x) {
        if (!id) {
          // Typed, e.g. "download Quantum Tide": look for that title in the movies shown so far.
          const text = x.session.messages[x.session.messages.length - 1].text;
          const shown = x.session.messages.flatMap((m) => (m.kind === 'movies' ? m.items : []));
          id = shown.find((m) => has(text, m.title))?.id;
          if (!id) return 'Tap **Download** on the movie you want, or type “download” and the title of a movie I’ve suggested.';
        }
        const d = await x.api.getMovieDownload(id);
        if (d.title) x.user(`Download ${d.title}`);
        if (!d.ok) return d.message;
        startDownload(d.url, d.filename);
        return { kind: 'download', title: d.title, url: d.url, filename: d.filename };
      },
      async similar(id, x) {
        const m = await x.api.getMovie(id);
        if (!m) return 'That movie is no longer listed.';
        x.user(`More like ${m.title}`);
        return moviesReply(x.api, { genres: m.genres, exclude: m.id, limit: 3 }, () => `If **${m.title}** looks good, try these ${listJoin(m.genres).toLowerCase()} picks:`);
      },
      cinemas(_, x) {
        x.user('Only movies in cinemas');
        const a = x.answers;
        return moviesReply(x.api, { genres: a.genres || [], language: a.language || 'any', minRating: a.rating || 0, inCinemas: true },
          (res) => res.relaxed.length
            ? `Nothing exact is in cinemas, so I relaxed the **${listJoin(res.relaxed)}**. Playing now:`
            : 'Here’s what’s playing in cinemas right now:');
      },
      seat(arg, x) {
        const [title, day, time] = String(arg).split('|');
        x.user(`${day} at ${time}`);
        return `Great choice: **${title}**, ${day.toLowerCase()} at ${time}. In the full portal this opens the seat map and checkout.`;
      },
    },

    renderers: {
      video: (m) => `<div class="pcb-card-plain">
        <h4>${icon('play')}${esc(m.title)}</h4>
        <video controls preload="metadata" src="${esc(m.url)}" style="display:block;width:100%;margin-top:8px;border-radius:10px"></video>
      </div>`,
      download: (m) => `<div class="pcb-card-plain">
        <h4>${icon('download')}${esc(m.title)}</h4>
        <p class="pcb-meta">Your download should start now. If it doesn’t, use this button:</p>
        <p class="pcb-acts"><a class="pcb-btn is-solid" href="${esc(m.url)}" download="${esc(m.filename)}">${icon('download')}Download again</a></p>
      </div>`,
      movies: (m) => {
        const first = m.items.slice(0, 3).map(movieCard).join('');
        const rest = m.items.slice(3);
        return `<div class="pcb-list">${first}${rest.length
          ? `<details class="pcb-more"><summary>Show ${rest.length} more</summary><div class="pcb-list">${rest.map(movieCard).join('')}</div></details>`
          : ''}</div>`;
      },
      showtimes: (m) => `<div class="pcb-card-plain">
        <h4>${icon('clock')}${esc(m.movie.title)}</h4>
        <p class="pcb-meta">${esc(m.movie.cinema)}</p>
        ${m.days.map((d) => `<div class="pcb-st-day"><span>${esc(d.label)}</span><div class="pcb-times">${
          d.times.map((t) => `<button type="button" class="pcb-time" data-act="seat" data-arg="${esc(`${m.movie.title}|${d.label}|${t}`)}">${esc(t)}</button>`).join('')
        }</div></div>`).join('')}
      </div>`,
    },
  };

  /* =============================================================== ENCORE */

  const ENCORE_FACE = `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="currentColor"/><path d="M10.5 27v-3.5a13.5 13.5 0 0 1 27 0V27" stroke="#1b1720" stroke-width="3.2" fill="none"/><rect x="7" y="24.5" width="7" height="11" rx="3.5" fill="#1b1720"/><rect x="34" y="24.5" width="7" height="11" rx="3.5" fill="#1b1720"/><circle cx="19" cy="26.5" r="3.4" fill="#fff"/><circle cx="29" cy="26.5" r="3.4" fill="#fff"/><circle cx="19.6" cy="27" r="1.7" fill="#1b1720"/><circle cx="29.6" cy="27" r="1.7" fill="#1b1720"/><path d="M19.5 33.5q4.5 3.6 9 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M33 9.5v6.2a2 2 0 1 1-1.4-1.9V10.6l5-1.2v4.9a2 2 0 1 1-1.4-1.9" fill="#fff"/></svg>`;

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

  function tierRow(c, t, m) {
    const pick = t.id === m.tier;
    const short = t.left < m.qty;
    const soldPct = t.total ? Math.round(((t.total - t.left) / t.total) * 100) : 100;
    return `<li class="pcb-tier${pick ? ' is-pick' : ''}${t.left === 0 ? ' is-out' : ''}">
      <div class="pcb-tier-n">
        <strong>${esc(t.name)}${pick ? ' <em>your pick</em>' : ''}</strong>
        <span>${fmtTaka(t.price)}${m.qty > 1 ? ` · <b>${fmtTaka(t.price * m.qty)}</b> for ${esc(m.qty)}` : ''}</span>
      </div>
      <div class="pcb-tier-s">
        <span class="pcb-pill s-${esc(t.status.key)}">${esc(t.status.label)}</span>
        <span class="pcb-bar" title="${soldPct}% sold"><i style="width:${soldPct}%"></i></span>
        <small>${esc(t.left)} of ${esc(t.total)} left</small>
      </div>
      <button type="button" class="pcb-btn${pick ? ' is-solid' : ''}" data-act="reserve" data-arg="${esc(`${c.id}|${t.id}|${m.qty}`)}"${short ? ' disabled' : ''}>${t.left === 0 ? 'Sold out' : short ? `Only ${esc(t.left)}` : 'Reserve'}</button>
    </li>`;
  }

  const encore = {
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

    renderers: {
      tiers: (m) => `<div class="pcb-tiercmp">${m.tiers.map((t) => `
        <section class="pcb-tc t-${esc(t.id)}">
          <header><strong>${esc(t.name)}</strong><span>${t.priceFrom === t.priceTo ? fmtTaka(t.priceFrom) : `${fmtTaka(t.priceFrom)} – ${fmtTaka(t.priceTo)}`}</span></header>
          <p class="pcb-tc-tag">${esc(t.tagline)}</p>
          <ul>${t.features.map((f) => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul>
          <p class="pcb-tc-ref">${icon('info')}<span>${esc(t.refund)}</span></p>
        </section>`).join('')}</div>`,

      concerts: (m) => `<div class="pcb-list">${m.items.map((c) => {
        const tiers = m.tier === 'all' ? c.tiers : [c.tiers.find((t) => t.id === m.tier), ...c.tiers.filter((t) => t.id !== m.tier)];
        return `<article class="pcb-cc">
          <header class="pcb-cc-ban" style="--a:${esc(c.colors[0])};--b:${esc(c.colors[1])}">
            <span class="pcb-pill s-${esc(c.status.key)}">${esc(c.status.label)}</span>
            <h4>${esc(c.artist)}</h4>
            <p>${esc(c.tour)} · ${esc(c.genres.join(', '))}</p>
          </header>
          <div class="pcb-cc-body">
            <p class="pcb-line">${icon('calendar')}${esc(fmtDate(c.date))}, ${esc(fmtTime(c.date))}</p>
            <p class="pcb-line">${icon('pin')}${esc(c.venue)}, ${esc(c.city)}</p>
            <ul class="pcb-tiers">${tiers.map((t) => tierRow(c, t, m)).join('')}</ul>
          </div>
        </article>`;
      }).join('')}</div>`,

      hold: ({ hold: h }) => `<div class="pcb-card-plain pcb-hold">
        <div class="pcb-hold-top">${icon('check')}<div><h4>Tickets on hold</h4><p class="pcb-meta">Held for 10 minutes, until ${esc(fmtTime(h.expiresAt))}</p></div></div>
        <dl>
          <dt>Booking ref</dt><dd>${esc(h.ref)}</dd>
          <dt>Concert</dt><dd>${esc(h.artist)}</dd>
          <dt>When</dt><dd>${esc(fmtDate(h.date))}, ${esc(fmtTime(h.date))}</dd>
          <dt>Where</dt><dd>${esc(h.venue)}, ${esc(h.city)}</dd>
          <dt>Tickets</dt><dd>${esc(h.qty)} × ${esc(h.tierName)} at ${fmtTaka(h.unit)}</dd>
          <dt>Total</dt><dd class="pcb-total">${fmtTaka(h.total)}</dd>
        </dl>
        <p class="pcb-note">${icon('info')}<span>Demo only: no payment is taken. The full portal continues to checkout from here.</span></p>
      </div>`,
    },
  };

  window.PortalChatbot.registerCharacter(reel);
  window.PortalChatbot.registerCharacter(encore);
})();
