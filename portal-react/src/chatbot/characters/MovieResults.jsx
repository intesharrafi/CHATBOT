import Icon from '../Icon.jsx';
import { num } from '../text.js';
import ActionButton from './ActionButton.jsx';
import { nameOf } from './options.js';
import { REEL_TEXT, dayName } from './reel.text.js';

// Cards use the language their message was sent in.
const textFor = (lang) => REEL_TEXT[lang] || REEL_TEXT.en;

function MovieCard({ movie: m, lang }) {
  const t = textFor(lang);
  const inCinema = m.availability === 'cinema';
  return (
    <article className="pcb-mv">
      <div className="pcb-poster" style={{ '--a': m.colors[0], '--b': m.colors[1] }}><span>{m.title.replace(/^the\s+/i, '')[0]}</span></div>
      <div className="pcb-mv-body">
        <h4>{m.title}</h4>
        <p className="pcb-meta">{num(m.year, lang)} · {t.runtime(Math.floor(m.runtime / 60), m.runtime % 60)} · {nameOf(m.language, lang)}</p>
        <p className="pcb-tags">
          <span className="pcb-rate"><Icon name="star" />{num(m.rating.toFixed(1), lang)}</span>
          <span className={`pcb-avail${inCinema ? ' is-cinema' : ''}`}>{inCinema ? t.inCinemas : t.streaming}</span>
          {m.genres.map((g) => <span key={g} className="pcb-tag">{nameOf(g, lang)}</span>)}
        </p>
        <p className="pcb-syn">{(lang === 'bn' && m.synopsisBn) || m.synopsis}</p>
        <p className="pcb-acts">
          <ActionButton action="download" arg={m.id} icon="download" solid>{t.download}</ActionButton>
          {inCinema
            ? <ActionButton action="showtimes" arg={m.id} icon="clock">{t.showtimes}</ActionButton>
            : <ActionButton action="watch" arg={m.id} icon="play">{t.watch}</ActionButton>}
          <ActionButton action="similar" arg={m.id}>{t.more}</ActionButton>
        </p>
      </div>
    </article>
  );
}

export function MovieList({ message }) {
  const cards = message.items.map((m) => <MovieCard key={m.id} movie={m} lang={message.lang} />);
  return (
    <div className="pcb-list">
      {cards.slice(0, 3)}
      {cards.length > 3 && (
        <details className="pcb-more">
          <summary>{textFor(message.lang).showMore(cards.length - 3)}</summary>
          <div className="pcb-list">{cards.slice(3)}</div>
        </details>
      )}
    </div>
  );
}

export function Showtimes({ message: { movie, days, lang } }) {
  return (
    <div className="pcb-card-plain">
      <h4><Icon name="clock" />{movie.title}</h4>
      <p className="pcb-meta">{movie.cinema}</p>
      {days.map((d) => (
        <div key={d.label} className="pcb-st-day">
          <span>{dayName(d.label, lang)}</span>
          <div className="pcb-times">
            {d.times.map((t) => <ActionButton key={t} className="pcb-time" action="seat" arg={`${movie.title}|${d.label}|${t}`}>{num(t, lang)}</ActionButton>)}
          </div>
        </div>
      ))}
    </div>
  );
}

export function VideoMessage({ message: m }) {
  return (
    <div className="pcb-card-plain">
      <h4><Icon name="play" />{m.title}</h4>
      <video controls preload="metadata" src={m.url} style={{ display: 'block', width: '100%', marginTop: 8, borderRadius: 10 }} />
    </div>
  );
}

export function DownloadMessage({ message: m }) {
  return (
    <div className="pcb-card-plain">
      <h4><Icon name="download" />{m.title}</h4>
      <p className="pcb-meta">{textFor(m.lang).downloading}</p>
      <p className="pcb-acts"><a className="pcb-btn is-solid" href={m.url} download={m.filename}><Icon name="download" />{textFor(m.lang).downloadAgain}</a></p>
    </div>
  );
}
