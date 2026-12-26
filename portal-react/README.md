# Marquee portal, React version

The same portal and chatbot as the parent folder, built with React and Vite.

## Run it

```
npm install     (first time only)
npm run dev
```

Open http://localhost:5173. The movie server starts with it. Movies are read from
`../movie-server`, so keep this folder inside `portal-chatbot`.

`npm run build` then `npm run preview` runs the finished version. To host it online you also need
to run the movie API; see `vite.config.js` for how it is connected.

## Where things are

```
src/main.jsx                  starts React
src/App.jsx                   chooses the page and always shows the chatbot
src/pages/                    HomePage and MoviesPage
src/components/               header, movie tiles, movie window
src/api/portalApi.js          searches movies and concerts
src/data/mockDb.js            sample concerts and movies
src/chatbot/engine.js         conversation logic: questions, answers, session timeout (no React)
src/chatbot/useChatbot.js     connects the engine to React; sessionMinutes is set here
src/chatbot/Chatbot.jsx       chat window
src/chatbot/MessageList.jsx   the messages
src/chatbot/characters/       Reel and Encore: questions, options, result cards
src/chatbot/characters/*.text.js   what Reel and Encore say, in English and Bangla
src/chatbot/characters/options.js  option buttons and the English, Bangla and Banglish words they match
src/chatbot/i18n.js           text of the chat window, in English and Bangla
```
