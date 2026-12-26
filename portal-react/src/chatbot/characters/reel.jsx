import { has, listJoin } from '../text.js';
import { opt, ANY_WORDS } from './options.js';
import { MovieList, Showtimes, VideoMessage, DownloadMessage } from './MovieResults.jsx';

const REEL_FACE = <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="currentColor"/><path d="M9 13.5h30v6.5H9z" fill="#1b1720"/><path d="M13 13.5l4 6.5M20.5 13.5l4 6.5M28 13.5l4 6.5M35.5 13.5l3.5 5.7" stroke="#fff" strokeWidth="2.4"/><circle cx="17.5" cy="28.5" r="3.6" fill="#fff"/><circle cx="30.5" cy="28.5" r="3.6" fill="#fff"/><circle cx="18.3" cy="29" r="1.8" fill="#1b1720"/><circle cx="31.3" cy="29" r="1.8" fill="#1b1720"/><path d="M18.5 35.5q5.5 4 11 0" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round"/></svg>;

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

export const reel = {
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

  // Which component shows each kind of result.
  renderers: { movies: MovieList, showtimes: Showtimes, video: VideoMessage, download: DownloadMessage },
};
