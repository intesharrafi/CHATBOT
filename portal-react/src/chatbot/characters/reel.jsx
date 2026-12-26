import { has, hasAny, listJoin } from '../text.js';
import { GENRES, LANGUAGES, RATINGS, nameOf } from './options.js';
import { REEL_TEXT, dayName } from './reel.text.js';
import { MovieList, Showtimes, VideoMessage, DownloadMessage } from './MovieResults.jsx';

const REEL_FACE = <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="currentColor"/><path d="M9 13.5h30v6.5H9z" fill="#1b1720"/><path d="M13 13.5l4 6.5M20.5 13.5l4 6.5M28 13.5l4 6.5M35.5 13.5l3.5 5.7" stroke="#fff" strokeWidth="2.4"/><circle cx="17.5" cy="28.5" r="3.6" fill="#fff"/><circle cx="30.5" cy="28.5" r="3.6" fill="#fff"/><circle cx="18.3" cy="29" r="1.8" fill="#1b1720"/><circle cx="31.3" cy="29" r="1.8" fill="#1b1720"/><path d="M18.5 35.5q5.5 4 11 0" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round"/></svg>;

const T = REEL_TEXT;
const genreNames = (genres, lang) => genres.map((g) => nameOf(g, lang));

const movieSummary = (a, lang) => [
  a.genres?.length ? listJoin(genreNames(a.genres, lang), lang) : T[lang].anyGenre,
  a.language === 'any' ? T[lang].anyLanguage : nameOf(a.language, lang),
  a.rating ? T[lang].ratingFrom(a.rating) : T[lang].anyRating,
].join(' · ');

// Clicks a temporary link so the browser saves the file.
function startDownload(url, filename) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

async function moviesReply(x, criteria, lead) {
  const res = await x.api.searchMovies(criteria);
  if (!res.items.length) return T[x.lang].none;
  return [lead(res), { kind: 'movies', items: res.items }];
}

const KEYWORDS = ['সিনেমা', 'মুভি', 'ছবি', 'ফিল্ম', 'চলচ্চিত্র', 'ডাউনলোড', 'chobi', 'cinemar', 'muvi'];

export const reel = {
  id: 'movies',
  name: 'Reel',
  color: '#d62839',
  avatar: REEL_FACE,
  text: T,
  isAbout: (t) => /\b(movies?|films?|cinemas?|watch|showtimes?|trailer|series|downloads?)\b/i.test(t) || hasAny(t, KEYWORDS),

  steps: [
    { key: 'genres', multi: true, options: GENRES, ack: (v, lang) => T[lang].steps.genres.ack(genreNames(v, lang)) },
    { key: 'language', options: LANGUAGES },
    {
      key: 'rating',
      options: RATINGS,
      autofill: false,
      parse: (t) => {
        const m = t.match(/(\d+(?:\.\d+)?)/);
        if (m && +m[1] >= 1 && +m[1] <= 10) return { value: +m[1] };
        // "সবচেয়ে ভালো" (the best) also contains "ভালো" (good), so look for the best first.
        return hasAny(t, RATINGS[2].syn) ? { value: 8 } : null;
      },
    },
  ],

  searching: (a, lang) => T[lang].searching(movieSummary(a, lang)),
  search: (a, api) => api.searchMovies({ genres: a.genres, language: a.language, minRating: a.rating }),
  present: (res, a, lang) => {
    if (!res.items.length) return T[lang].none;
    const lead = res.relaxed.length ? T[lang].relaxed(res.relaxed) : T[lang].found(res.total, movieSummary(a, lang));
    return [lead, { kind: 'movies', items: res.items }, T[lang].after];
  },
  doneChips: (lang) => [
    { label: T[lang].onlyCinemas, action: 'act:cinemas' },
    { label: T[lang].concertTickets, action: 'switch:tickets', kind: 'alt' },
  ],
  commands: [
    { test: (t) => hasAny(t, ['download', 'ডাউনলোড', 'নামাও', 'নামাতে']), action: 'download' },
    {
      test: (t) => /\b(in cinemas?|now showing|playing now|in theaters?|on big screen)\b/i.test(t)
        || hasAny(t, ['সিনেমা হল', 'সিনেমা হলে', 'হলে চলছে', 'এখন চলছে', 'প্রেক্ষাগৃহ', 'cinema hole', 'hole cholche']),
      action: 'cinemas',
    },
  ],

  actions: {
    async showtimes(id, x) {
      const m = await x.api.getMovie(id);
      if (!m) return T[x.lang].gone;
      x.user(T[x.lang].userShowtimes(m.title));
      return [{ kind: 'showtimes', movie: { id: m.id, title: m.title, cinema: m.cinema }, days: m.days }];
    },
    async watch(id, x) {
      const m = await x.api.getMovie(id);
      if (!m) return T[x.lang].gone;
      x.user(T[x.lang].userWatch(m.title));
      if (!m.streamUrl) return T[x.lang].noServer;
      return { kind: 'video', title: m.title, url: m.streamUrl };
    },
    async download(id, x) {
      if (!id) {
        // Typed, e.g. "download Quantum Tide": look for that title in the movies shown so far.
        const text = x.session.messages[x.session.messages.length - 1].text;
        const shown = x.session.messages.flatMap((m) => (m.kind === 'movies' ? m.items : []));
        id = shown.find((m) => has(text, m.title))?.id;
        if (!id) return T[x.lang].downloadHow;
      }
      const d = await x.api.getMovieDownload(id);
      if (!d.ok) return d.code === 'gone' ? T[x.lang].gone : T[x.lang].noServer;
      x.user(T[x.lang].userDownload(d.title));
      startDownload(d.url, d.filename);
      return { kind: 'download', title: d.title, url: d.url, filename: d.filename };
    },
    async similar(id, x) {
      const m = await x.api.getMovie(id);
      if (!m) return T[x.lang].gone;
      x.user(T[x.lang].userSimilar(m.title));
      return moviesReply(x, { genres: m.genres, exclude: m.id, limit: 3 },
        () => T[x.lang].similar(m.title, listJoin(genreNames(m.genres, x.lang), x.lang)));
    },
    cinemas(_, x) {
      x.user(T[x.lang].userCinemas);
      const a = x.answers;
      return moviesReply(x, { genres: a.genres || [], language: a.language || 'any', minRating: a.rating || 0, inCinemas: true },
        (res) => (res.relaxed.length ? T[x.lang].cinemasRelaxed(res.relaxed) : T[x.lang].cinemas));
    },
    seat(arg, x) {
      const [title, day, time] = String(arg).split('|');
      x.user(T[x.lang].userSeat(dayName(day, x.lang), time));
      return T[x.lang].seat(title, dayName(day, x.lang), time);
    },
  },

  // Which component shows each kind of result.
  renderers: { movies: MovieList, showtimes: Showtimes, video: VideoMessage, download: DownloadMessage },
};
