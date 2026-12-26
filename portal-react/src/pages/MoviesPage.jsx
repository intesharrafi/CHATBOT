import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Icon from '../chatbot/Icon.jsx';
import { chatbot } from '../chatbot/useChatbot.js';
import Header from '../components/Header.jsx';
import MovieDialog from '../components/MovieDialog.jsx';
import { DownloadLink, MovieFacts, MovieTile } from '../components/MovieParts.jsx';

const NO_FILTERS = { q: '', genre: '', language: '', rating: 0 };
const unique = (list) => [...new Set(list)].sort();

export default function MoviesPage() {
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('Loading movies…');
  const [filters, setFilters] = useState(NO_FILTERS);
  const [chosen, setChosen] = useState(null); // { movie, play }

  // This page is always dark.
  useEffect(() => {
    document.title = 'Movie library | Marquee';
    document.documentElement.dataset.theme = 'dark';
    return () => { delete document.documentElement.dataset.theme; };
  }, []);

  // Get the movies from the movie server.
  useEffect(() => {
    let cancelled = false;
    fetch('/api/movies')
      .then((res) => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
      .then((list) => {
        if (cancelled) return;
        setMovies([...list].sort((a, b) => b.rating - a.rating));
        setStatus(list.length ? '' : 'There are no movies on the server yet.');
      })
      .catch(() => { if (!cancelled) setStatus('The movies couldn’t be loaded. Check that the server is running, then refresh.'); });
    return () => { cancelled = true; };
  }, []);

  const setFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  const open = (movie, play = false) => setChosen({ movie, play });

  const genres = unique(movies.flatMap((m) => m.genres));
  const q = filters.q.trim().toLowerCase();
  const filtering = !!(q || filters.genre || filters.language || Number(filters.rating));
  const hits = movies.filter((m) =>
    (!q || [m.title, m.synopsis, m.language, ...m.genres].some((s) => s.toLowerCase().includes(q)))
    && (!filters.genre || m.genres.includes(filters.genre))
    && (!filters.language || m.language === filters.language)
    && m.rating >= Number(filters.rating));
  const top = movies[0];

  return (
    <>
      <Header links={<><Link to="/">Home</Link><NavLink to="/movies">Movie library</NavLink></>}>
        <button type="button" className="ghost" onClick={() => chatbot.openChat('movies')}>Ask Reel</button>
      </Header>

      <main className="library">
        <h1 className="sr">Movie library</h1>
        {top && !filtering && (
          <section className="feature" style={{ '--a': top.colors[0], '--b': top.colors[1] }}>
            <div className="wrap">
              <h2>{top.title}</h2>
              <MovieFacts movie={top} />
              <p>{top.synopsis}</p>
              <p className="acts">
                <button type="button" className="act solid" onClick={() => open(top, true)}><Icon name="play" />Play</button>
                <DownloadLink movie={top} />
              </p>
            </div>
          </section>
        )}

        <div className="wrap">
          {top && (
            <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
              <input type="search" name="q" placeholder="Search movies" aria-label="Search movies" value={filters.q} onChange={setFilter} />
              <select name="genre" aria-label="Genre" value={filters.genre} onChange={setFilter}>
                <option value="">All genres</option>{genres.map((g) => <option key={g}>{g}</option>)}
              </select>
              <select name="language" aria-label="Language" value={filters.language} onChange={setFilter}>
                <option value="">All languages</option>{unique(movies.map((m) => m.language)).map((l) => <option key={l}>{l}</option>)}
              </select>
              <select name="rating" aria-label="Rating" value={filters.rating} onChange={setFilter}>
                <option value={0}>Any rating</option><option value={7}>7+ rating</option><option value={8}>8+ rating</option>
              </select>
            </form>
          )}
          <p className="status" role="status">
            {status || (filtering && (hits.length ? `${hits.length} ${hits.length === 1 ? 'movie' : 'movies'} found` : 'No movies match. Try removing a filter.'))}
          </p>
          {top && (filtering
            ? <ul className="grid">{hits.map((m) => <MovieTile key={m.id} movie={m} onOpen={open} />)}</ul>
            : (
              <>
                <Row title="Top rated" movies={movies.slice(0, 10)} onOpen={open} />
                {genres.map((g) => <Row key={g} title={g} movies={movies.filter((m) => m.genres.includes(g))} onOpen={open} />)}
              </>
            ))}
        </div>
      </main>

      {chosen && <MovieDialog movie={chosen.movie} autoPlay={chosen.play} onClose={() => setChosen(null)} />}
    </>
  );
}

function Row({ title, movies, onOpen }) {
  return (
    <section className="row">
      <h2>{title}</h2>
      <ul className="strip">{movies.map((m) => <MovieTile key={m.id} movie={m} onOpen={onOpen} />)}</ul>
    </section>
  );
}
