import Icon from '../Icon.jsx';
import ActionButton from './ActionButton.jsx';

const runtime = (min) => `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`;

function MovieCard({ movie: m }) {
  const inCinema = m.availability === 'cinema';
  return (
    <article className="pcb-mv">
      <div className="pcb-poster" style={{ '--a': m.colors[0], '--b': m.colors[1] }}><span>{m.title.replace(/^the\s+/i, '')[0]}</span></div>
      <div className="pcb-mv-body">
        <h4>{m.title}</h4>
        <p className="pcb-meta">{m.year} · {runtime(m.runtime)} · {m.language}</p>
        <p className="pcb-tags">
          <span className="pcb-rate"><Icon name="star" />{m.rating.toFixed(1)}</span>
          <span className={`pcb-avail${inCinema ? ' is-cinema' : ''}`}>{inCinema ? 'In cinemas' : 'Streaming'}</span>
          {m.genres.map((g) => <span key={g} className="pcb-tag">{g}</span>)}
        </p>
        <p className="pcb-syn">{m.synopsis}</p>
        <p className="pcb-acts">
          <ActionButton action="download" arg={m.id} icon="download" solid>Download</ActionButton>
          {inCinema
            ? <ActionButton action="showtimes" arg={m.id} icon="clock">Showtimes</ActionButton>
            : <ActionButton action="watch" arg={m.id} icon="play">Watch now</ActionButton>}
          <ActionButton action="similar" arg={m.id}>More like this</ActionButton>
        </p>
      </div>
    </article>
  );
}

export function MovieList({ message }) {
  const cards = message.items.map((m) => <MovieCard key={m.id} movie={m} />);
  return (
    <div className="pcb-list">
      {cards.slice(0, 3)}
      {cards.length > 3 && (
        <details className="pcb-more">
          <summary>Show {cards.length - 3} more</summary>
          <div className="pcb-list">{cards.slice(3)}</div>
        </details>
      )}
    </div>
  );
}

export function Showtimes({ message: { movie, days } }) {
  return (
    <div className="pcb-card-plain">
      <h4><Icon name="clock" />{movie.title}</h4>
      <p className="pcb-meta">{movie.cinema}</p>
      {days.map((d) => (
        <div key={d.label} className="pcb-st-day">
          <span>{d.label}</span>
          <div className="pcb-times">
            {d.times.map((t) => <ActionButton key={t} className="pcb-time" action="seat" arg={`${movie.title}|${d.label}|${t}`}>{t}</ActionButton>)}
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
      <p className="pcb-meta">Your download should start now. If it doesn’t, use this button:</p>
      <p className="pcb-acts"><a className="pcb-btn is-solid" href={m.url} download={m.filename}><Icon name="download" />Download again</a></p>
    </div>
  );
}
