import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fmtDate, fmtTaka } from '../chatbot/text.js';
import { chatbot } from '../chatbot/useChatbot.js';
import Header from '../components/Header.jsx';
import { mockDb as db } from '../data/mockDb.js';

const colors = (x) => ({ '--a': x.colors[0], '--b': x.colors[1] });
const heroMovies = ['m03', 'm02', 'm19'].map((id) => db.movies.find((m) => m.id === id));
const heroConcert = db.concerts.find((c) => c.id === 'c10');
const inCinemas = db.movies.filter((m) => m.availability === 'cinema').slice(0, 10);
const nextConcerts = [...db.concerts].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 6);

export default function HomePage() {
  useEffect(() => { document.title = 'Marquee'; }, []);
  return (
    <>
      <Header links={<><a href="#movies">Movies</a><Link to="/movies">Movie library</Link><a href="#concerts">Concerts</a><a href="#tickets">Ticket types</a></>}>
        <button type="button" className="ghost">Sign in</button>
      </Header>

      <main>
        <Hero />

        <section className="band" id="movies">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <h2>Now in cinemas</h2>
                <p>Not sure what to pick? Reel can narrow it down by genre, language and rating. Or <Link to="/movies">browse and download from the movie library</Link>.</p>
              </div>
              <AskButton id="movies" />
            </div>
            <div className="posters">
              {inCinemas.map((m) => (
                <article key={m.id} className="poster-card">
                  <div className="art" style={colors(m)}><span className="rate">★ {m.rating.toFixed(1)}</span><strong>{m.title}</strong></div>
                  <div><h3>{m.title}</h3><p>{m.genres.join(', ')} · {m.language}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="band alt-band" id="concerts">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <h2>Upcoming concerts</h2>
                <p>Encore checks live stock for every ticket type and holds seats for you.</p>
              </div>
              <AskButton id="tickets" className="blue" />
            </div>
            <ol className="gigs">{nextConcerts.map((c) => <Concert key={c.id} concert={c} />)}</ol>
          </div>
        </section>

        <section className="band" id="tickets">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <h2>Three ticket types at every concert</h2>
                <p>Prices vary by show. Encore tells you exactly what is left for each one.</p>
              </div>
            </div>
            <div className="tiers">{db.ticketTiers.map((t) => <TicketType key={t.id} type={t} />)}</div>
            <p className="sample">All titles, artists, venues and prices on this page are sample data.</p>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap foot-in">
          <span className="logo small">Marquee</span>
          <span>Chat bot demo. Open it from the red button in the corner.</span>
        </div>
      </footer>
    </>
  );
}

function Hero() {
  return (
    <section className="hero">
      <div className="wrap hero-in">
        <div className="hero-copy">
          <h1>Tonight’s film or next month’s gig, found in a chat</h1>
          <p>Tell our assistants what you like. Reel searches the movie catalogue; Encore checks concert tickets, prices and seats left.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="stack">
            {heroMovies.map((m) => <div key={m.id} className="poster-big" style={colors(m)}><strong>{m.title}</strong><span>{m.genres.join(' · ')}</span></div>)}
          </div>
          <div className="stub">
            <span className="stub-k">Premium</span>
            <strong>{heroConcert.artist}</strong>
            <span>{fmtDate(heroConcert.date)} · {heroConcert.venue}</span>
          </div>
          <div className="bubble b1">Something scary in Bangla?</div>
          <div className="bubble b2">Found 2 picks for you.</div>
        </div>
      </div>
    </section>
  );
}

function AskButton({ id, className = '' }) {
  const c = chatbot.characters.find((x) => x.id === id);
  return <button type="button" className={`pill ${className}`} onClick={() => chatbot.openChat(id)}><span className="cta-av">{c.avatar}</span>Ask {c.name}</button>;
}

function stockLabel(c) {
  const tiers = Object.values(c.tiers);
  const left = tiers.reduce((n, t) => n + t.left, 0);
  const total = tiers.reduce((n, t) => n + t.total, 0);
  if (left === 0) return ['few', 'Sold out'];
  if (left / total < 0.12) return ['few', 'Almost gone'];
  if (left / total < 0.35) return ['fast', 'Selling fast'];
  return ['ok', 'On sale'];
}

function Concert({ concert: c }) {
  const date = new Date(c.date);
  const [key, label] = stockLabel(c);
  return (
    <li className="gig">
      <div className="gig-date" style={colors(c)}><strong>{date.getDate()}</strong><span>{date.toLocaleDateString('en-GB', { month: 'short' })}</span></div>
      <div><h3>{c.artist}</h3><p>{c.tour} · {c.venue}, {c.city}</p></div>
      <div className="gig-price"><strong>from {fmtTaka(c.tiers.basic.price)}</strong><span className={`st-${key}`}>{label}</span></div>
    </li>
  );
}

function TicketType({ type: t }) {
  const prices = db.concerts.map((c) => c.tiers[t.id].price);
  return (
    <article className={`tier ${t.id}`}>
      <h3>{t.name}</h3>
      <p className="price">{fmtTaka(Math.min(...prices))} <small>to {fmtTaka(Math.max(...prices))}</small></p>
      <p>{t.tagline}</p>
      <ul>{t.features.map((f) => <li key={f}>{f}</li>)}</ul>
      <p className="ref">{t.refund}</p>
    </article>
  );
}
