(function (global) {
  'use strict';

  const db = global.PortalMockDB;
  const DAY = 864e5;
  const lc = (s) => String(s ?? '').toLowerCase().trim();
  const clone = (o) => JSON.parse(JSON.stringify(o));
  
  const latency = (min = 450, max = 1050) =>
    new Promise((r) => setTimeout(r, min + Math.random() * (max - min)));

  const ratio = (left, total) => (total ? left / total : 0);
  function tierStatus(left, total) {
    if (left <= 0) return { key: 'out', label: 'Sold out' };
    const r = ratio(left, total);
    if (r < 0.12) return { key: 'few', label: 'Few left' };
    if (r < 0.35) return { key: 'fast', label: 'Selling fast' };
    return { key: 'ok', label: 'Available' };
  }

  function shapeConcert(c) {
    const tiers = db.ticketTiers.map((def) => {
      const t = c.tiers[def.id];
      return { id: def.id, name: def.name, price: t.price, total: t.total, left: t.left, status: tierStatus(t.left, t.total) };
    });
    const left = tiers.reduce((n, t) => n + t.left, 0);
    const total = tiers.reduce((n, t) => n + t.total, 0);
    const r = ratio(left, total);
    const status =
      left === 0 ? { key: 'out', label: 'Sold out' }
      : r < 0.12 ? { key: 'few', label: 'Almost gone' }
      : r < 0.35 ? { key: 'fast', label: 'Selling fast' }
      : { key: 'ok', label: 'On sale' };
    return clone({
      id: c.id, artist: c.artist, tour: c.tour, genres: c.genres, city: c.city,
      venue: c.venue, date: c.date, colors: c.colors, tiers, status,
      priceFrom: Math.min(...tiers.map((t) => t.price)),
    });
  }

  // Tries the strict filter first, then drops criteria one at a time.
  // Returns which criteria had to be relaxed so the bot can say so.
  function relaxedSearch(list, must, optional, sort) {
    const combos = [[]];
    optional.forEach((_, i) => combos.push([i]));
    if (optional.length > 1) combos.push(optional.map((_, i) => i));
    for (const dropped of combos) {
      const hits = list.filter((x) => must(x) && optional.every((o, i) => dropped.includes(i) || o.test(x)));
      if (hits.length) return { hits: hits.sort(sort), relaxed: dropped.map((i) => optional[i].name) };
    }
    return { hits: [], relaxed: [] };
  }

  // The movies stored on the movie server. If the server isn't running (for example,
  // index.html was opened by double-clicking), falls back to the sample list, without files.
  async function loadMovies() {
    try {
      const res = await fetch('/api/movies');
      if (res.ok) return await res.json();
    } catch (e) { /* server not running */ }
    return db.movies;
  }

  const PortalAPI = {
    /** criteria: { genres: string[], language: 'English'|...|'any', minRating: number, inCinemas?: boolean, exclude?: id, limit?: number } */
    async searchMovies({ genres = [], language = 'any', minRating = 0, inCinemas = false, exclude = null, limit = 6 } = {}) {
      await latency();
      const g = genres.map(lc);
      const score = (m) => m.genres.filter((x) => g.includes(lc(x))).length * 10 + m.rating;
      const { hits, relaxed } = relaxedSearch(
        await loadMovies(),
        (m) => m.id !== exclude && (!inCinemas || m.availability === 'cinema') && (!g.length || m.genres.some((x) => g.includes(lc(x)))),
        [
          { name: 'language', test: (m) => lc(language) === 'any' || lc(m.language) === lc(language) },
          { name: 'rating', test: (m) => m.rating >= (minRating || 0) },
        ],
        (a, b) => score(b) - score(a),
      );
      return { total: hits.length, items: clone(hits.slice(0, limit)), relaxed };
    },

    /** One movie with three days of showtimes. */
    async getMovie(id) {
      await latency(250, 500);
      const m = (await loadMovies()).find((x) => x.id === id);
      if (!m) return null;
      const days = m.availability !== 'cinema' ? [] : [0, 1, 2].map((i) => ({
        label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow'
          : new Date(Date.now() + i * DAY).toLocaleDateString('en-GB', { weekday: 'long' }),
        times: m.times.filter((_, k) => (k + i) % 4 !== 3),
      }));
      return clone({ ...m, cinema: 'Marquee Cineplex, Hall ' + ((parseInt(m.id.slice(1), 10) % 6) + 1), days });
    },

    /** Where to download a movie's file. Returns { ok, title, url, filename } or { ok: false, message }. */
    async getMovieDownload(id) {
      const m = (await loadMovies()).find((x) => x.id === id);
      if (!m) return { ok: false, message: 'That movie is no longer on the server.' };
      if (!m.downloadUrl) return { ok: false, message: 'Downloads need the movie server, which isn’t running right now.' };
      return { ok: true, title: m.title, url: m.downloadUrl, filename: m.filename };
    },

    /** criteria: { query?: string, genres?: string[], city: string|'any', withinDays: number (0 = any time), limit?: number } */
    async searchConcerts({ query = '', genres = [], city = 'any', withinDays = 0, limit = 4 } = {}) {
      await latency(700, 1400);
      const now = Date.now();
      const q = lc(query);
      const g = genres.map(lc);
      const matchesWhat = (c) => {
        if (!q && !g.length) return true;
        if (g.length && c.genres.some((x) => g.includes(lc(x)))) return true;
        return !!q && [c.artist, c.tour, c.venue, ...c.genres].some((s) => lc(s).includes(q) || q.includes(lc(s)));
      };
      const { hits, relaxed } = relaxedSearch(
        db.concerts,
        (c) => new Date(c.date).getTime() > now && matchesWhat(c),
        [
          { name: 'city', test: (c) => lc(city) === 'any' || lc(c.city) === lc(city) },
          { name: 'date range', test: (c) => !withinDays || new Date(c.date).getTime() <= now + withinDays * DAY },
        ],
        (a, b) => new Date(a.date) - new Date(b.date),
      );
      return { total: hits.length, items: hits.slice(0, limit).map(shapeConcert), relaxed };
    },

    async getConcert(id) {
      await latency(200, 400);
      const c = db.concerts.find((x) => x.id === id);
      return c ? shapeConcert(c) : null;
    },

    /** Ticket type definitions plus the price range across all concerts. */
    async getTicketTiers() {
      await latency(200, 400);
      return clone(db.ticketTiers.map((t) => {
        const prices = db.concerts.map((c) => c.tiers[t.id].price);
        return { ...t, priceFrom: Math.min(...prices), priceTo: Math.max(...prices) };
      }));
    },

    /** Holds seats for 10 minutes. Returns { ok, message? , ref, ... }. */
    async holdTickets({ concertId, tier, qty }) {
      await latency(600, 1000);
      const c = db.concerts.find((x) => x.id === concertId);
      const t = c && c.tiers[tier];
      if (!t) return { ok: false, message: 'That ticket type no longer exists.' };
      if (t.left < qty) return { ok: false, message: t.left ? `Only ${t.left} left in that ticket type.` : 'That ticket type has just sold out.' };
      t.left -= qty;
      const def = db.ticketTiers.find((d) => d.id === tier);
      return {
        ok: true,
        ref: 'MQ-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
        expiresAt: new Date(Date.now() + 10 * 60e3).toISOString(),
        artist: c.artist, date: c.date, venue: c.venue, city: c.city,
        tierName: def.name, qty, unit: t.price, total: t.price * qty,
      };
    },
  };

  global.PortalAPI = PortalAPI;
})(window);
