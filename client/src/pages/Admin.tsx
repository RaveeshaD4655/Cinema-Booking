import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Admin() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'movies' | 'screens' | 'showtimes' | 'bookings'>('movies');
  
  // Data states
  const [movies, setMovies] = useState<any[]>([]);
  const [screens, setScreens] = useState<any[]>([]);
  const [showtimes, setShowtimes] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [movieForm, setMovieForm] = useState({ title: '', genre: 'Action', duration: 120, description: '', posterUrl: '', ageRating: 'PG-13' });
  const [screenForm, setScreenForm] = useState({ name: '', rows: 8, columns: 10 });
  const [showtimeForm, setShowtimeForm] = useState({ movieId: '', screenId: '', startTime: '', price: 1500 });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    loadAllData();
  }, []);

  async function loadAllData() {
    setLoading(true);
    try {
      const [mRes, sRes, shRes, bRes] = await Promise.all([
        api.get('/movies'),
        api.get('/screens'),
        api.get('/showtimes'),
        api.get('/bookings/all').catch(() => ({ data: [] }))
      ]);
      setMovies(mRes.data);
      setScreens(sRes.data);
      setShowtimes(shRes.data);
      setBookings(bRes.data);

      if (mRes.data.length > 0 && !showtimeForm.movieId) {
        setShowtimeForm(prev => ({ ...prev, movieId: mRes.data[0]._id }));
      }
      if (sRes.data.length > 0 && !showtimeForm.screenId) {
        setShowtimeForm(prev => ({ ...prev, screenId: sRes.data[0]._id }));
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddMovie(e: React.FormEvent) {
    e.preventDefault();
    if (!movieForm.title || !movieForm.description) return;
    try {
      await api.post('/movies', movieForm);
      setStatusMsg('🎬 Movie created successfully!');
      setMovieForm({ title: '', genre: 'Action', duration: 120, description: '', posterUrl: '', ageRating: 'PG-13' });
      loadAllData();
    } catch (err) {
      setStatusMsg('❌ Failed to create movie.');
    }
  }

  async function handleAddScreen(e: React.FormEvent) {
    e.preventDefault();
    if (!screenForm.name) return;
    try {
      const capacity = screenForm.rows * screenForm.columns;
      await api.post('/screens', { ...screenForm, capacity });
      setStatusMsg('🏛️ Screen hall created successfully!');
      setScreenForm({ name: '', rows: 8, columns: 10 });
      loadAllData();
    } catch (err) {
      setStatusMsg('❌ Failed to create screen.');
    }
  }

  async function handleAddShowtime(e: React.FormEvent) {
    e.preventDefault();
    if (!showtimeForm.movieId || !showtimeForm.screenId || !showtimeForm.startTime) return;
    try {
      await api.post('/showtimes', {
        ...showtimeForm,
        startTime: new Date(showtimeForm.startTime).toISOString()
      });
      setStatusMsg('⏰ Showtime scheduled successfully!');
      loadAllData();
    } catch (err) {
      setStatusMsg('❌ Failed to schedule showtime.');
    }
  }

  async function handleDelete(type: 'movies' | 'screens' | 'showtimes', id: string) {
    if (!confirm(`Are you sure you want to delete this ${type.slice(0, -1)}?`)) return;
    try {
      await api.delete(`/${type}/${id}`);
      setStatusMsg(`Deleted ${type.slice(0, -1)}.`);
      loadAllData();
    } catch (err) {
      setStatusMsg('❌ Delete failed.');
    }
  }

  if (user?.role !== 'admin') {
    return (
      <main className="empty-state error-state" style={{ margin: '80px auto', maxWidth: '500px' }}>
        <h2>🚫 Admin Access Restricted</h2>
        <p>You must be logged in as an Administrator to access the Studio Management Portal.</p>
        <p>Demo Admin: <strong>admin@cinema.com</strong> / <strong>Admin123!</strong></p>
        <Link className="button" to="/login">Log in as Admin</Link>
      </main>
    );
  }

  return (
    <main className="admin-studio-page">
      <div className="admin-header">
        <div>
          <p className="eyebrow">MANAGEMENT PORTAL</p>
          <h1>Admin Studio</h1>
        </div>
        <button className="button button-outline" onClick={loadAllData}>🔄 Refresh Data</button>
      </div>

      {statusMsg && (
        <div className="admin-status-toast" onClick={() => setStatusMsg(null)}>
          {statusMsg}
        </div>
      )}

      {/* Overview Stats */}
      <section className="admin-stats-grid">
        <div className="admin-stat-card">
          <span className="stat-label">Active Movies</span>
          <strong className="stat-value">{movies.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="stat-label">Cinema Screens</span>
          <strong className="stat-value">{screens.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="stat-label">Showtimes Scheduled</span>
          <strong className="stat-value">{showtimes.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="stat-label">System Bookings</span>
          <strong className="stat-value">{bookings.length}</strong>
        </div>
      </section>

      {/* Tabs */}
      <div className="admin-tabs">
        <button className={activeTab === 'movies' ? 'active' : ''} onClick={() => setActiveTab('movies')}>
          🎬 Movies ({movies.length})
        </button>
        <button className={activeTab === 'screens' ? 'active' : ''} onClick={() => setActiveTab('screens')}>
          🏛️ Screens ({screens.length})
        </button>
        <button className={activeTab === 'showtimes' ? 'active' : ''} onClick={() => setActiveTab('showtimes')}>
          ⏰ Showtimes ({showtimes.length})
        </button>
        <button className={activeTab === 'bookings' ? 'active' : ''} onClick={() => setActiveTab('bookings')}>
          🎟️ All Bookings ({bookings.length})
        </button>
      </div>

      {/* Movies Tab */}
      {activeTab === 'movies' && (
        <div className="tab-content">
          <form className="admin-form-card" onSubmit={handleAddMovie}>
            <h3>Add New Feature Film</h3>
            <div className="form-grid">
              <label>
                Movie Title *
                <input required value={movieForm.title} onChange={e => setMovieForm({ ...movieForm, title: e.target.value })} placeholder="e.g. Inception" />
              </label>
              <label>
                Genre *
                <select value={movieForm.genre} onChange={e => setMovieForm({ ...movieForm, genre: e.target.value })}>
                  <option>Action</option>
                  <option>Sci-Fi</option>
                  <option>Drama</option>
                  <option>Thriller</option>
                  <option>Comedy</option>
                  <option>Animation</option>
                </select>
              </label>
              <label>
                Duration (mins) *
                <input type="number" required value={movieForm.duration} onChange={e => setMovieForm({ ...movieForm, duration: Number(e.target.value) })} />
              </label>
              <label>
                Age Rating *
                <select value={movieForm.ageRating} onChange={e => setMovieForm({ ...movieForm, ageRating: e.target.value })}>
                  <option>G</option>
                  <option>PG</option>
                  <option>PG-13</option>
                  <option>12A</option>
                  <option>15</option>
                  <option>18</option>
                </select>
              </label>
              <label className="col-span-2">
                Poster Image URL
                <input value={movieForm.posterUrl} onChange={e => setMovieForm({ ...movieForm, posterUrl: e.target.value })} placeholder="https://..." />
              </label>
              <label className="col-span-2">
                Description *
                <textarea required rows={3} value={movieForm.description} onChange={e => setMovieForm({ ...movieForm, description: e.target.value })} placeholder="Synopsis..." />
              </label>
            </div>
            <button className="button" type="submit">+ Create Movie</button>
          </form>

          <div className="admin-list-grid">
            {movies.map(m => (
              <div key={m._id} className="admin-item-card">
                <div className="item-poster">
                  {m.posterUrl ? <img src={m.posterUrl} alt={m.title} /> : <div className="placeholder-art">FILM</div>}
                </div>
                <div className="item-info">
                  <h4>{m.title}</h4>
                  <p className="meta">{m.genre} • {m.duration} min • {m.ageRating}</p>
                  <p className="description">{m.description}</p>
                  <button className="button button-danger button-sm" onClick={() => handleDelete('movies', m._id)}>🗑️ Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Screens Tab */}
      {activeTab === 'screens' && (
        <div className="tab-content">
          <form className="admin-form-card" onSubmit={handleAddScreen}>
            <h3>Add New Cinema Screen / Hall</h3>
            <div className="form-grid">
              <label>
                Screen Name *
                <input required value={screenForm.name} onChange={e => setScreenForm({ ...screenForm, name: e.target.value })} placeholder="e.g. IMAX Screen 1" />
              </label>
              <label>
                Rows Count (Max 30) *
                <input type="number" min={1} max={30} value={screenForm.rows} onChange={e => setScreenForm({ ...screenForm, rows: Number(e.target.value) })} />
              </label>
              <label>
                Columns Count (Max 40) *
                <input type="number" min={1} max={40} value={screenForm.columns} onChange={e => setScreenForm({ ...screenForm, columns: Number(e.target.value) })} />
              </label>
              <label>
                Calculated Total Capacity
                <input disabled value={screenForm.rows * screenForm.columns} />
              </label>
            </div>
            <button className="button" type="submit">+ Create Screen</button>
          </form>

          <div className="admin-list-grid">
            {screens.map(s => (
              <div key={s._id} className="admin-item-card">
                <div className="item-info">
                  <h4>🏛️ {s.name}</h4>
                  <p className="meta">Grid: {s.rows} Rows × {s.columns} Columns</p>
                  <p className="description">Total Seating Capacity: <strong>{s.capacity} Seats</strong></p>
                  <button className="button button-danger button-sm" onClick={() => handleDelete('screens', s._id)}>🗑️ Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Showtimes Tab */}
      {activeTab === 'showtimes' && (
        <div className="tab-content">
          <form className="admin-form-card" onSubmit={handleAddShowtime}>
            <h3>Schedule Showtime</h3>
            <div className="form-grid">
              <label>
                Select Movie *
                <select value={showtimeForm.movieId} onChange={e => setShowtimeForm({ ...showtimeForm, movieId: e.target.value })}>
                  {movies.map(m => <option key={m._id} value={m._id}>{m.title}</option>)}
                </select>
              </label>
              <label>
                Select Screen *
                <select value={showtimeForm.screenId} onChange={e => setShowtimeForm({ ...showtimeForm, screenId: e.target.value })}>
                  {screens.map(s => <option key={s._id} value={s._id}>{s.name} ({s.capacity} seats)</option>)}
                </select>
              </label>
              <label>
                Date & Start Time *
                <input type="datetime-local" required value={showtimeForm.startTime} onChange={e => setShowtimeForm({ ...showtimeForm, startTime: e.target.value })} />
              </label>
              <label>
                Base Ticket Price (Rs.) *
                <input type="number" required value={showtimeForm.price} onChange={e => setShowtimeForm({ ...showtimeForm, price: Number(e.target.value) })} />
              </label>
            </div>
            <button className="button" type="submit">+ Schedule Showtime</button>
          </form>

          <div className="admin-list-grid">
            {showtimes.map(st => (
              <div key={st._id} className="admin-item-card">
                <div className="item-info">
                  <h4>🎬 {st.movieId?.title || 'Unknown Movie'}</h4>
                  <p className="meta">🏛️ {st.screenId?.name || 'Screen'} • Rs. {st.price}</p>
                  <p className="description">
                    ⏰ {new Date(st.startTime).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <button className="button button-danger button-sm" onClick={() => handleDelete('showtimes', st._id)}>🗑️ Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="tab-content">
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Seat</th>
                  <th>Status</th>
                  <th>Price</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length > 0 ? bookings.map(b => (
                  <tr key={b._id}>
                    <td><code>{b._id.slice(-6)}</code></td>
                    <td><strong>{b.seatNumber}</strong></td>
                    <td>
                      <span className={`status-badge status-${b.status}`}>
                        {b.status.toUpperCase()}
                      </span>
                    </td>
                    <td>Rs. {b.price}</td>
                    <td>{new Date(b.bookedAt || b.heldAt || b.createdAt).toLocaleString()}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="muted text-center">No bookings recorded yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
