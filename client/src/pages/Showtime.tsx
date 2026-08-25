import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SeatMap } from '../components/SeatMap';
import { api } from '../services/api';

export default function Showtime() {
  const { id } = useParams();
  const { user } = useAuth();
  const [showtime, setShowtime] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    api.get('/showtimes')
      .then(r => {
        const found = r.data.find((s: any) => s._id === id);
        setShowtime(found);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (!user) {
    return (
      <main className="showtime-login-prompt">
        <div className="auth-card">
          <h2>🔐 Authentication Required</h2>
          <p>Please log in to your account to view live seat availability and select seats.</p>
          <div className="button-group">
            <Link className="button" to="/login">Log In</Link>
            <Link className="button button-outline" to="/register">Create Account</Link>
          </div>
        </div>
      </main>
    );
  }

  if (loading) {
    return <main className="empty-state"><h3>Loading showtime & screen layout...</h3></main>;
  }

  if (!showtime) {
    return <main className="empty-state error-state showtime-not-found"><h2>Showtime unavailable</h2><p>This screening is no longer available. Choose a current showtime to select seats.</p><Link className="button" to="/now-showing">View Now Showing</Link></main>;
  }

  const movieTitle = showtime?.movieId?.title || 'Feature Film';
  const screenName = showtime?.screenId?.name || 'Screen 1';
  const rows = showtime?.screenId?.rows || 8;
  const cols = showtime?.screenId?.columns || 10;
  const basePrice = showtime?.price || 1500;
  const startTime = showtime?.startTime ? new Date(showtime.startTime) : new Date();

  return (
    <main className="showtime-booking-page">
      <div className="booking-header">
        <Link className="back-link" to={showtime?.movieId?._id ? `/movies/${showtime.movieId._id}` : '/'}>
          ← Back to Film Details
        </Link>
        <div className="showtime-meta-card">
          <div>
            <span className="eyebrow">NOW BOOKING SEATS</span>
            <h1>{movieTitle}</h1>
            <p className="showtime-details">
              🏛️ <strong>{screenName}</strong> &nbsp;•&nbsp; 
              📅 <strong>{startTime.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</strong> &nbsp;•&nbsp; 
              ⏰ <strong>{startTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</strong>
            </p>
          </div>
          <div className="price-tag">
            <span>Base Ticket</span>
            <strong>Rs. {basePrice.toLocaleString()}</strong>
          </div>
        </div>
      </div>

      <SeatMap
        showtimeId={id!}
        userId={user.id}
        rows={rows}
        columns={cols}
        basePrice={basePrice}
      />
    </main>
  );
}
