import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

export default function Home() {
  const [featuredMovies, setFeaturedMovies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/movies')
      .then(r => setFeaturedMovies(r.data.slice(0, 4)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">YOUR NEXT GREAT ESCAPE</p>
          <h1>Stories worth<br /><em>staying for.</em></h1>
          <p className="hero-text">
            Find your seat, settle in, and let the big screen do the rest. Discover what is playing at CURTAIN Cinema tonight.
          </p>
          <div className="hero-actions">
            <Link className="button" to="/now-showing">Browse All Films ➔</Link>
            <Link className="button button-outline" to="/coming-soon">Coming Soon</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="reel reel-one">✦</div>
          <div className="reel reel-two">✦</div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="quick-stats">
        <div>
          <strong>{featuredMovies.length || '6+'}</strong>
          <span>Films Playing Now</span>
        </div>
        <div>
          <strong>LIVE</strong>
          <span>Real-time Seat Map</span>
        </div>
        <div>
          <strong>4K & Atmos</strong>
          <span>IMAX Surround Sound</span>
        </div>
        <div>
          <strong>24/7</strong>
          <span>Instant Online Booking</span>
        </div>
      </section>

      {/* Booking Steps */}
      <section className="booking-steps">
        <div>
          <span className="step-number">01</span>
          <strong>Select a Movie</strong>
          <small>Browse Now Showing titles</small>
        </div>
        <div>
          <span className="step-number">02</span>
          <strong>Pick Your Showtime</strong>
          <small>Choose your preferred screen & time</small>
        </div>
        <div>
          <span className="step-number">03</span>
          <strong>Live Seat Selection</strong>
          <small>Lock in VIP, Premium or Standard seats</small>
        </div>
        <div>
          <span className="step-number">04</span>
          <strong>Instant Confirmation</strong>
          <small>Receive digital ticket instantly</small>
        </div>
      </section>

      {/* Spotlight Movies */}
      <section className="catalogue">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FEATURED SPOTLIGHT</p>
            <h2>Now Showing Tonight</h2>
          </div>
          <Link className="text-link" to="/now-showing">View full marquee ➔</Link>
        </div>

        {loading ? (
          <div className="empty-state">Loading featured movies...</div>
        ) : (
          <div className="movie-grid">
            {featuredMovies.map(movie => (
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
                  <Link className="button button-sm" to={`/movies/${movie._id}`}>
                    Book Tickets ➔
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
