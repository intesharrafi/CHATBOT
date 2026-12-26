# Portal chat bot

A floating chat widget with one assistant character per portal section. Each
character asks for the user's preferences, searches its section through the
portal API, and suggests matching items.

| Character | Section | Asks for | Suggests |
|---|---|---|---|
| **Reel** | Movies | genres (one or more), language, minimum rating | matching movies, best match first, with a download button, showtimes or "watch now", and "more like this" |
| **Encore** | Concerts | artist or genre, city, date range, ticket type, number of tickets | concerts with live stock for **Basic / Normal / Premium**: price, total for N tickets, seats left, sold-out state; shows what each ticket type includes and its refund rule; holds seats for 10 minutes |

Movies come from the movie server. Concerts are mock data for now (`js/mock-db.js`).

## Run it

Install Node.js, then in this folder:

```
npm run build     (first time, and after changing portal-react)
npm start
```

- Portal: http://localhost:3000
- Movie library (browse, watch, download): http://localhost:3000/movies

This runs the React version in `portal-react/`. The plain HTML version is kept as a backup: open
`index.html` directly. It works without watching or downloading.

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
download everything. Add accounts before putting it on the internet.

## Files

```
movie-server/       the server, movies.json (catalogue) and files/ (videos)
index.html          demo portal page that hosts the widget
movies.html         movie library (js/movies-page.js, css/movies.css)
css/chatbot.css     widget styles (everything scoped under .pcb)
css/demo.css        demo page only
js/mock-db.js       sample movies, concerts, ticket types  ← delete when going live
js/portal-api.js    the ONLY data layer the bot calls      ← swap for real endpoints
js/chatbot.js       engine + UI (launcher, panel, chips, typing, state)
js/characters.js    Reel and Encore: questions, search, result cards
js/demo.js          renders the demo page and boots the widget
```

## Add it to a project

```html
<link rel="stylesheet" href="css/chatbot.css">
<!-- Optional: the fonts the design uses -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap">

<script src="js/portal-api.js"></script>   <!-- your real API version -->
<script src="js/chatbot.js"></script>
<script src="js/characters.js"></script>
<script>
  PortalChatbot.init({ api: PortalAPI });
</script>
```

The red launcher button appears in the bottom-right corner. To open the bot from your own
buttons:

```js
PortalChatbot.open();            // home screen (pick an assistant)
PortalChatbot.open('movies');    // straight to Reel
PortalChatbot.open('tickets');   // straight to Encore
PortalChatbot.close();
```

In React or Vue, load the three scripts once (for example in `index.html`) and call
`PortalChatbot.init()` once in your root component's mount effect.

### `init` options

| Option | Default | |
|---|---|---|
| `api` | `window.PortalAPI` | object with the functions below |
| `title`, `subtitle` | "Portal assistants" | header on the home screen |
| `homeTitle`, `homeText`, `teaserText`, `footer` | | copy |
| `persist` | `'session'` | keeps conversations across page loads in `sessionStorage`; `'none'` to turn off |
| `sessionMinutes` | `3` | minutes without activity before the chat is cleared and a new session starts; `0` to turn off |
| `teaserDelay` | `1800` | ms before the "Ask our assistants" bubble appears |
| `mount` | `document.body` | element to mount into |
| `onChange(state)` | | called on every change, such as for analytics |

## Connect the real portal

Replace the bodies in `js/portal-api.js` with `fetch` calls. Keep the return shapes:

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
- `colors` drive the generated poster and banner art. Once you have real images, change `movieCard()` and the `concerts` renderer in `characters.js` to show them.

## Add a new section

Copy one character object in `js/characters.js` and change:

- `id`, `name`, `role`, `section`, `color`, `avatar` (inline SVG), `blurb`, `intro`, `keywords` (used to route typed requests to the right assistant)
- `steps`: each has `key`, `ask`, `options` (`{label, value, syn[]}`), and optionally `multi`, `parse(text)`, `ack(value)`, `before()`, `example`, `retry`
- `search(answers, api)`, `present(result, answers)`, `doneChips()`
- `actions` for buttons inside result cards (`data-act` / `data-arg`), `commands` for typed shortcuts, and `renderers` for new message kinds

Then call `PortalChatbot.registerCharacter(def)`. The engine needs no changes.

## What the user can type

- Option chips work, and so does free text. "something funny in Bangla" picks the genre **and** the language, and the bot skips the questions that are already answered.
- "rock concert in Dhaka this week, 2 tickets" fills four of Encore's five questions.
- "what's the difference between ticket types?", "help", "start over", and "in cinemas" work at any point.
- Asking Reel about tickets, or Encore about movies, offers a hand-off to the other assistant. Each conversation is kept.
