import Icon from '../chatbot/Icon.jsx';

function fileSize(bytes) {
  if (bytes >= 1e9) return (bytes / 1e9).toFixed(1) + ' GB';
  if (bytes >= 1e6) return (bytes / 1e6).toFixed(1) + ' MB';
  return Math.max(1, Math.round(bytes / 1e3)) + ' KB';
}

export function MovieFacts({ movie: m }) {
  return <p className="facts">★ {m.rating.toFixed(1)} · {m.year} · {Math.floor(m.runtime / 60)}h {m.runtime % 60}m · {m.language}</p>;
}

export function DownloadLink({ movie: m }) {
  return <a className="act" href={m.downloadUrl} download={m.filename}><Icon name="download" />Download <small>{fileSize(m.size)}</small></a>;
}

export function MovieTile({ movie: m, onOpen }) {
  return (
    <li>
      <button type="button" className="tile" style={{ '--a': m.colors[0], '--b': m.colors[1] }} onClick={() => onOpen(m)}>
        <span className="rate">★ {m.rating.toFixed(1)}</span><strong>{m.title}</strong><span>{m.genres.join(' · ')}</span>
      </button>
    </li>
  );
}
