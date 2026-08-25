import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

type Booking = { _id: string; seatNumber: string; price: number; bookedAt?: string; showtimeId?: { startTime?: string; price?: number; movieId?: { title?: string; posterUrl?: string }; screenId?: { name?: string } } };

export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const navigate = useNavigate();
  useEffect(() => { api.get('/bookings/user/me').then(response => setBookings(response.data)).catch(() => setError(true)).finally(() => setLoading(false)); }, []);
  if (!localStorage.getItem('token')) return <main className="empty-state page-state"><h1>Your bookings</h1><p>Log in to see tickets and booking history.</p><Link className="button" to="/login">Log in</Link></main>;
  const upcoming = bookings.filter(booking => booking.showtimeId?.startTime && new Date(booking.showtimeId.startTime) >= new Date());
  const past = bookings.filter(booking => !upcoming.includes(booking));
  const bookingCard = (booking: Booking) => { const show = booking.showtimeId; return <article className="booking-card" key={booking._id}><div className="booking-poster poster poster-1">{show?.movieId?.posterUrl&&<img src={show.movieId.posterUrl} alt=""/>}<strong>{show?.movieId?.title || 'Cinema screening'}</strong></div><div className="booking-info"><p className="eyebrow">BOOKING {booking._id.slice(-6).toUpperCase()}</p><h3>{show?.movieId?.title || 'Cinema screening'}</h3><p className="meta">{show?.startTime ? new Date(show.startTime).toLocaleString() : 'Date unavailable'} <span>•</span> {show?.screenId?.name || 'Screen'} <span>•</span> Seat {booking.seatNumber}</p><strong className="booking-price">Rs. {booking.price}</strong></div></article>; };
  return <main className="bookings-page"><div className="page-heading"><div><p className="eyebrow">YOUR TICKETS</p><h1>My bookings</h1></div><button className="button" onClick={() => navigate('/')}>Explore films</button></div>{loading&&<div className="empty-state">Loading your tickets...</div>}{!loading&&error&&<div className="empty-state error-state"><h3>Could not load bookings</h3><p>Check that the cinema server is running and try again.</p></div>}{!loading&&!error&&<><section className="booking-section"><h2>Upcoming</h2>{upcoming.length?upcoming.map(bookingCard):<div className="empty-state"><h3>No upcoming bookings</h3><p>Your next cinema night is waiting.</p><Link className="text-link" to="/">Explore movies →</Link></div>}</section><section className="booking-section"><h2>Past bookings</h2>{past.length?past.map(bookingCard):<p className="muted">Your completed bookings will appear here.</p>}</section></>}</main>;
}