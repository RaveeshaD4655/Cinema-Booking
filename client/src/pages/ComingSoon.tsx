import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function ComingSoon() {
  const [notified, setNotified] = useState<Record<string, boolean>>({});

  const upcomingMovies = [
    {
      _id: 'cs-1',
      title: 'Arena of Gladiators',
      genre: 'Action / History',
      releaseDate: 'Sep 15, 2026',
      duration: 150,
      ageRating: '15',
      posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&q=80',
      description: 'A legendary warrior steps into the colossal arena once again to fight for honor, freedom, and the empire.'
    },
    {
      _id: 'cs-2',
      title: 'Beyond the Eclipse',
      genre: 'Sci-Fi / Thriller',
      releaseDate: 'Oct 02, 2026',
      duration: 135,
      ageRating: '12A',
      posterUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=800&q=80',
      description: 'When an unexpected cosmic eclipse shuts down planetary communications, a stranded deep-space outpost must survive.'
    },
    {
      _id: 'cs-3',
      title: 'The Silent Symphony',
      genre: 'Drama / Music',
      releaseDate: 'Oct 28, 2026',
      duration: 122,
      ageRating: 'PG',
      posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80',
      description: 'A prodigy composer loses his hearing right before his career premiere and discovers a new way to feel harmony.'
    },
    {
      _id: 'cs-4',
      title: 'Neon Odyssey 2099',
      genre: 'Cyberpunk / Action',
      releaseDate: 'Nov 12, 2026',
      duration: 148,
      ageRating: '15',
      posterUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=80',
      description: 'The saga continues as rival cybernetic factions battle for control over the core neural mainframe.'
    }
  ];

  function toggleNotification(id: string) {
    setNotified(prev => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <main className="catalogue-page">
      <div className="page-header">
        <p className="eyebrow">MARK YOUR CALENDARS</p>
        <h1>Coming Soon</h1>
        <p className="page-subtitle">The next generation of blockbuster stories are arriving on our big screens soon.</p>
      </div>

      <div className="movie-grid">
        {upcomingMovies.map(movie => (
          <article className="movie-card" key={movie._id}>
            <div className="poster">
              <img src={movie.posterUrl} alt={movie.title} />
              <span className="poster-kicker coming-kicker">ARRIVING {movie.releaseDate}</span>
            </div>
            <div className="movie-info">
              <div>
                <h3>{movie.title}</h3>
                <p className="meta">{movie.genre} • {movie.duration} min • {movie.ageRating}</p>
              </div>
              <p className="description">{movie.description}</p>
              <button
                className={`button button-sm ${notified[movie._id] ? 'button-outline' : ''}`}
                onClick={() => toggleNotification(movie._id)}
              >
                {notified[movie._id] ? '🔔 Reminder Set' : '🔔 Remind Me'}
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="coming-banner">
        <div>
          <h3>Want early ticket alerts for upcoming premieres?</h3>
          <p>Create an account to receive advance booking notifications and VIP lounge discounts.</p>
        </div>
        <Link className="button" to="/register">Create Free Account ➔</Link>
      </div>
    </main>
  );
}
