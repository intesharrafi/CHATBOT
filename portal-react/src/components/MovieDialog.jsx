import { useEffect, useRef } from 'react';
import Icon from '../chatbot/Icon.jsx';
import { DownloadLink, MovieFacts } from './MovieParts.jsx';

// The window that opens when a movie is chosen.
export default function MovieDialog({ movie: m, autoPlay, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className="detail" aria-labelledby="detail-title" onCancel={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <video controls preload="metadata" autoPlay={autoPlay} src={m.streamUrl} style={{ '--a': m.colors[0], '--b': m.colors[1] }} />
      <button type="button" className="close" aria-label="Close" onClick={onClose}><Icon name="x" /></button>
      <div className="detail-body">
        <h2 id="detail-title">{m.title}</h2>
        <MovieFacts movie={m} />
        <p>{m.synopsis}</p>
        <p className="facts">{m.genres.join(' · ')}</p>
        <p className="acts"><DownloadLink movie={m} /></p>
      </div>
    </dialog>
  );
}
