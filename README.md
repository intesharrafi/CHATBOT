# Marquee portal and chat bot

A React website with a floating chat bot, in English and Bangla. It has one assistant character per portal section. Each
character asks for the user's preferences, searches its section through the
portal API, and suggests matching items.

| Character | Section | Asks for | Suggests |
|---|---|---|---|
| **Reel** | Movies | genres (one or more), language, minimum rating | matching movies, best match first, with a download button, showtimes or "watch now", and "more like this" |
| **Encore** | Concerts | artist or genre, city, date range, ticket type, number of tickets | concerts with live stock for **Basic / Normal / Premium**: price, total for N tickets, seats left, sold-out state; shows what each ticket type includes and its refund rule; holds seats for 10 minutes |

Movies come from the movie server. Concerts are mock data for now (`portal-react/src/data/mockDb.js`).

## Run it

Install Node.js, then in this folder:

```
npm run build     (first time, and after changing portal-react)
npm start
```

- Portal: http://localhost:3000
- Movie library (browse, watch, download): http://localhost:3000/movies

While changing the code, use `npm run dev` in `portal-react/` instead: the page updates as you save.

## Host it on Render

Create a free **Web Service** from the GitHub repository with these settings:

| Setting | Value |
|---|---|
| Language | Node |
| Build command | `npm run build` |
| Start command | `npm start` |
| Environment variable | `HOST` = `0.0.0.0` |

## The movie server

Movies are stored in `movie-server/files/` and listed in `movie-server/movies.json`. The
library page and Reel show only movies whose file exists. The included files are short
**sample clips**; replace them with real movies.

To add a movie:

1. Copy the video into `movie-server/files/`. MP4 (H.264) plays in every browser.
2. Add an entry to `movies.json` with a new `id` and the file's name in `file`.
3. Optional: add `synopsisBn` with a Bangla description. Without it, the Bangla chat shows the English one.
4. Refresh the page. No restart is needed.

The server accepts connections from this computer only. To allow others on your network, start it
with the environment variable `HOST=0.0.0.0`. There is no sign-in, so anyone who can reach it can
download everything. Add accounts before uploading real movies.

## Files

```
portal-react/       the website and chat bot; its README lists the source files
movie-server/       the server, movies.json (catalogue) and files/ (videos)
package.json        build and start commands
```

## Connect the real portal

Replace the bodies in `portal-react/src/api/portalApi.js` with `fetch` calls. Keep the return shapes:

| Function | Receives | Returns |
|---|---|---|
| `searchMovies` | `{ genres[], language, minRating, inCinemas?, exclude?, limit? }` | `{ total, items: Movie[], relaxed: string[] }` |
| `getMovie` | `id` | `Movie & { cinema, days: [{ label, times[] }] }` |
| `getMovieDownload` | `id` | `{ ok: true, title, url, filename }` or `{ ok: false, message }` |
| `searchConcerts` | `{ query, genres[], city, withinDays }` | `{ total, items: Concert[], relaxed: string[] }` |
| `getConcert` | `id` | `Concert` |
| `getTicketTiers` | | `[{ id, name, tagline, features[], refund, priceFrom, priceTo }]` |
| `holdTickets` | `{ concertId, tier, qty }` | `{ ok, message? , ref, expiresAt, artist, date, venue, city, tierName, qty, unit, total }` |

- `Movie`: `{ id, title, year, genres[], language, rating, runtime, availability: 'cinema'|'streaming', synopsis, colors: [a, b] }`
- Movies from the server also have `size`, `filename`, `streamUrl` and `downloadUrl`.
- `Concert`: `{ id, artist, tour, genres[], city, venue, date (ISO), colors, status: {key,label}, tiers: [{ id, name, price, total, left, status: {key,label} }] }`
- `relaxed` lists any criteria the search dropped to find results (for example `['rating']`). The bot tells the user.
- Status keys are `ok`, `fast`, `few` and `out`.
- `colors` drive the generated poster and banner art. Once you have real images, change `MovieResults.jsx` and `ConcertResults.jsx` in `portal-react/src/chatbot/characters/` to show them.

## Add a new section

In `portal-react/src/chatbot/characters/`, copy an assistant (`reel.jsx` and `reel.text.js`) and change:

- `id`, `name`, `color`, `avatar`, and `isAbout(text)`, which routes typed requests to the right assistant
- `text`: everything it says, under `en` and `bn`
- `steps`: each has `key` and `options` (from `options.js`), and optionally `multi`, `parse(text)`, `ack(value, lang)` and `before(api, lang)`
- `searching`, `search(answers, api)`, `present(result, answers, lang)` and `doneChips(lang)`
- `actions` for buttons inside result cards, `commands` for typed shortcuts, and `renderers` for new kinds of message

Then add it to `characters` in `portal-react/src/chatbot/useChatbot.js`.

## What the user can type

- Option chips work, and so does free text. "something funny in Bangla" picks the genre **and** the language, and the bot skips the questions that are already answered.
- "rock concert in Dhaka this week, 2 tickets" fills four of Encore's five questions.
- "what's the difference between ticket types?", "help", "start over", and "in cinemas" work at any point.
- Asking Reel about tickets, or Encore about movies, offers a hand-off to the other assistant. Each conversation is kept.
- Bangla and common Banglish work too: "ঢাকায় ২টা টিকিট" fills in the city and the number of tickets.
