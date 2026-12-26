import { listJoin, num } from '../text.js';

// Reel's text in both languages.
const RELAXED_BN = { language: 'ভাষা', rating: 'রেটিং' };
const bnRelaxed = (keys) => listJoin(keys.map((k) => RELAXED_BN[k] || k), 'bn');

export const REEL_TEXT = {
  en: {
    role: 'Movie guide', section: 'Movies',
    blurb: 'Tell Reel your favourite genres and it picks matching movies from the portal for you to download.',
    placeholder: 'Describe a movie mood, e.g. “something scary”',
    intro: [
      'Hi, I’m **Reel**, the movie guide for this portal.',
      'Answer three quick questions and I’ll search the catalogue for movies you’ll like.',
    ],
    help: 'I find movies by **genre**, **language** and **rating**. You can tap the options or type something like “a funny Bangla movie”.',
    restartLine: 'Fresh start. Let’s find another movie.',
    fallback: 'Tell me another genre, like “thriller” or “something funny”, and I’ll search again. Or tap **New search**.',
    steps: {
      genres: {
        ask: 'What are you in the mood for? Pick one or more genres and tap **Continue**, or just describe it.',
        example: 'something funny or scary',
        ack: (names) => (names.length ? `${listJoin(names)}. Good call.` : 'Open to anything. I like it.'),
      },
      language: { ask: 'Any language preference?', example: 'Bangla' },
      rating: { ask: 'Last one: how picky are we about ratings?', example: '7.5 or higher' },
    },
    anyGenre: 'any genre', anyLanguage: 'any language', anyRating: 'any rating', ratingFrom: (r) => `${r}+ rating`,
    searching: (summary) => `Searching the movie catalogue for **${summary}**…`,
    none: 'I couldn’t find a match in the catalogue. Try a different genre?',
    relaxed: (keys) => `Nothing matched everything exactly, so I relaxed the **${listJoin(keys)}**. Here are the closest picks:`,
    found: (n, summary) => `I found **${n}** ${n === 1 ? 'movie' : 'movies'} for ${summary}. Best match first:`,
    after: 'Tap **Download** on the movie you choose, or **More like this** to keep exploring.',
    onlyCinemas: 'Only in cinemas', concertTickets: 'Concert tickets',
    gone: 'That movie is no longer listed.',
    noServer: 'Watching and downloading need the movie server, which isn’t running right now.',
    downloadHow: 'Tap **Download** on the movie you want, or type “download” and the title of a movie I’ve suggested.',
    userShowtimes: (t) => `Showtimes for ${t}`, userWatch: (t) => `Watch ${t}`,
    userDownload: (t) => `Download ${t}`, userSimilar: (t) => `More like ${t}`, userCinemas: 'Only movies in cinemas',
    similar: (title, genres) => `If **${title}** looks good, try these ${genres.toLowerCase()} picks:`,
    cinemasRelaxed: (keys) => `Nothing exact is in cinemas, so I relaxed the **${listJoin(keys)}**. Playing now:`,
    cinemas: 'Here’s what’s playing in cinemas right now:',
    userSeat: (day, time) => `${day} at ${time}`,
    seat: (title, day, time) => `Great choice: **${title}**, ${day.toLowerCase()} at ${time}. In the full portal this opens the seat map and checkout.`,
    // Movie cards
    runtime: (h, m) => `${h}h ${String(m).padStart(2, '0')}m`,
    inCinemas: 'In cinemas', streaming: 'Streaming', download: 'Download', showtimes: 'Showtimes', watch: 'Watch now',
    more: 'More like this', showMore: (n) => `Show ${n} more`,
    downloading: 'Your download should start now. If it doesn’t, use this button:', downloadAgain: 'Download again',
  },
  bn: {
    role: 'সিনেমা গাইড', section: 'সিনেমা',
    blurb: 'Reel-কে আপনার পছন্দের ধরন জানান, সে পোর্টাল থেকে মানানসই সিনেমা বেছে দেবে, যা আপনি ডাউনলোড করতে পারবেন।',
    placeholder: 'কেমন সিনেমা চান? যেমন “ভয়ের কিছু”',
    intro: [
      'আমি **Reel**, এই পোর্টালের সিনেমা গাইড।',
      'ছোট তিনটি প্রশ্নের উত্তর দিন, আমি আপনার পছন্দের সিনেমা খুঁজে দেব।',
    ],
    help: 'আমি **ধরন**, **ভাষা** ও **রেটিং** দেখে সিনেমা খুঁজি। অপশন বেছে নিতে পারেন, অথবা লিখতে পারেন “হাসির বাংলা সিনেমা”।',
    restartLine: 'আবার শুরু করা যাক। চলুন আরেকটি সিনেমা খুঁজি।',
    fallback: 'অন্য কোনো ধরন লিখুন, যেমন “থ্রিলার” বা “হাসির কিছু”, আমি আবার খুঁজব। অথবা **নতুন করে খুঁজুন** চাপুন।',
    steps: {
      genres: {
        ask: 'কেমন সিনেমা দেখতে চান? এক বা একাধিক ধরন বেছে **এগিয়ে যান** চাপুন, অথবা লিখে জানান।',
        example: 'হাসির বা ভয়ের কিছু',
        ack: (names) => (names.length ? `${listJoin(names, 'bn')}। দারুণ পছন্দ।` : 'যেকোনো কিছু হলেই চলবে। বেশ!'),
      },
      language: { ask: 'কোন ভাষার সিনেমা চান?', example: 'বাংলা' },
      rating: { ask: 'শেষ প্রশ্ন: রেটিং কেমন হওয়া চাই?', example: '৭.৫ বা তার বেশি' },
    },
    anyGenre: 'যেকোনো ধরন', anyLanguage: 'যেকোনো ভাষা', anyRating: 'যেকোনো রেটিং', ratingFrom: (r) => `${num(r, 'bn')}+ রেটিং`,
    searching: (summary) => `সিনেমা খুঁজছি: **${summary}**…`,
    none: 'এমন কোনো সিনেমা পেলাম না। অন্য কোনো ধরন চেষ্টা করবেন?',
    relaxed: (keys) => `সবকিছু হুবহু মেলেনি, তাই **${bnRelaxed(keys)}** একটু শিথিল করেছি। সবচেয়ে কাছাকাছিগুলো দেখুন:`,
    found: (n, summary) => `**${num(n, 'bn')}টি** সিনেমা পেয়েছি (${summary})। সবচেয়ে মানানসইটি আগে:`,
    after: 'পছন্দের সিনেমায় **ডাউনলোড** চাপুন, অথবা আরও দেখতে **এমন আরও** চাপুন।',
    onlyCinemas: 'শুধু সিনেমা হলে', concertTickets: 'কনসার্টের টিকিট',
    gone: 'সিনেমাটি এখন আর তালিকায় নেই।',
    noServer: 'দেখা ও ডাউনলোডের জন্য মুভি সার্ভার দরকার, যা এখন চালু নেই।',
    downloadHow: 'যে সিনেমাটি চান তার **ডাউনলোড** বাটনে চাপুন, অথবা “ডাউনলোড” লিখে আমার দেখানো সিনেমার ইংরেজি নামটি লিখুন।',
    userShowtimes: (t) => `${t}: শোর সময়`, userWatch: (t) => `${t} দেখব`,
    userDownload: (t) => `${t} ডাউনলোড`, userSimilar: (t) => `${t}-এর মতো আরও`, userCinemas: 'শুধু সিনেমা হলের ছবি',
    similar: (title, genres) => `**${title}** ভালো লাগলে এগুলোও দেখতে পারেন (${genres}):`,
    cinemasRelaxed: (keys) => `হলে হুবহু মেলে এমন কিছু নেই, তাই **${bnRelaxed(keys)}** একটু শিথিল করেছি। এখন চলছে:`,
    cinemas: 'সিনেমা হলে এখন যা চলছে:',
    userSeat: (day, time) => `${day}, ${num(time, 'bn')}`,
    seat: (title, day, time) => `দারুণ পছন্দ: **${title}**, ${day}, ${num(time, 'bn')}। মূল পোর্টালে এখান থেকে আসন বাছাই ও পেমেন্টের পাতা খুলবে।`,
    runtime: (h, m) => `${num(h, 'bn')} ঘণ্টা ${num(m, 'bn')} মিনিট`,
    inCinemas: 'সিনেমা হলে', streaming: 'স্ট্রিমিং', download: 'ডাউনলোড', showtimes: 'শোর সময়', watch: 'এখনই দেখুন',
    more: 'এমন আরও', showMore: (n) => `আরও ${num(n, 'bn')}টি দেখুন`,
    downloading: 'ডাউনলোড এখনই শুরু হওয়ার কথা। না হলে এই বাটনে চাপুন:', downloadAgain: 'আবার ডাউনলোড করুন',
  },
};

const DAYS_BN = {
  Today: 'আজ', Tomorrow: 'আগামীকাল', Saturday: 'শনিবার', Sunday: 'রবিবার', Monday: 'সোমবার',
  Tuesday: 'মঙ্গলবার', Wednesday: 'বুধবার', Thursday: 'বৃহস্পতিবার', Friday: 'শুক্রবার',
};
export const dayName = (day, lang) => (lang === 'bn' && DAYS_BN[day]) || day;
