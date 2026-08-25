import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

export default function NowShowing() {
  const [movies, setMovies] = useState<any[]>([]);
  const [showtimes, setShowtimes] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All genres');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/movies'), api.get('/showtimes')])
      .then(([moviesResponse, showtimesResponse]) => { setMovies(moviesResponse.data); setShowtimes(showtimesResponse.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const genres = ['All genres', ...Array.from(new Set(movies.map(m => m.genre).filter(Boolean)))];

  const visibleMovies = useMemo(() => {
    return movies.filter(m => 
      (m.title || '').toLowerCase().includes(query.toLowerCase()) &&
      (genre === 'All genres' || m.genre === genre)
    );
  }, [movies, query, genre]);

  return (
    <main className="catalogue-page">
      <div className="page-header">
        <p className="eyebrow">CURRENTLY ON THE MARQUEE</p>
        <h1>Now Showing Films</h1>
        <p className="page-subtitle">Select a feature presentation to view available showtimes and reserve your seats.</p>
      </div>

      <div className="catalogue-tools">
        <div className="search-box">
          <span>⌕</span>
          <input
            placeholder="Search movies by title..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <select value={genre} onChange={e => setGenre(e.target.value)}>
          {genres.map(g => <option key={g}>{g}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="empty-state">Loading today's films and showtimes...</div>
      ) : visibleMovies.length === 0 ? (
        <div className="empty-state">
          <h3>No films match your criteria</h3>
          <p>Try searching for a different movie title or reset the genre filter.</p>
        </div>
      ) : (
        <div className="movie-grid">
          {visibleMovies.map(movie => (
            <article className="movie-card" key={movie._id}>
              <div className="poster">
                {movie.posterUrl ? (
                  <img src={movie.posterUrl} alt={movie.title} />
                ) : (
                  <div className="placeholder-art">FILM</div>
                )}
                <span className="poster-kicker">NOW PLAYING</span>
              </div>
              <div className="movie-info">
                <div>
                  <h3>{movie.title}</h3>
                  <p className="meta">{movie.genre} • {movie.duration} min • {movie.ageRating}</p>
                </div>
                <p className="description">{movie.description}</p>
                <div className="movie-showtimes"><span className="showtimes-label">Showtimes</span><div className="showtime-pills">{showtimes.filter(show => String(show.movieId?._id || show.movieId) === String(movie._id)).map(show => <Link className="showtime-pill" key={show._id} to={`/showtimes/${show._id}`}>{new Date(show.startTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</Link>)}{!showtimes.some(show => String(show.movieId?._id || show.movieId) === String(movie._id)) && <span className="no-showtimes">No times listed</span>}</div></div>
                <Link className="button button-sm" to={`/movies/${movie._id}`}>
                  View Showtimes ➔
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
