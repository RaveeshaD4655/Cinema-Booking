import { Link, NavLink, Routes, Route } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Home from './pages/Home';
import NowShowing from './pages/NowShowing';
import ComingSoon from './pages/ComingSoon';
import Login from './pages/Login';
import Register from './pages/Register';
import MovieDetail from './pages/MovieDetail';
import Showtime from './pages/Showtime';
import Admin from './pages/Admin';
import MyBookings from './pages/MyBookings';
import Contact from './pages/Contact';

function Footer() {
  return (
    <footer>
      <div className="footer-brand">
        <span className="brand-mark">C</span>
        <strong>CURTAIN<span className="brand-accent">.</span></strong>
        <p>Stories worth staying for.</p>
      </div>
      <div className="footer-links">
        <div>
          <strong>Explore</strong>
          <Link to="/">Home</Link>
          <Link to="/now-showing">Now showing</Link>
          <Link to="/coming-soon">Coming soon</Link>
        </div>
        <div>
          <strong>Account</strong>
          <Link to="/bookings">My bookings</Link>
          <Link to="/login">Log in</Link>
        </div>
        <div>
          <strong>Visit Us</strong>
          <Link to="/contact">Contact us</Link>
          <span>Open daily, 10:00 - 23:00</span>
          <span>support@curtain.cinema</span>
        </div>
      </div>
      <small className="footer-bottom">© 2026 CURTAIN. Cinema. All rights reserved.</small>
    </footer>
  );
}

export default function App() {
  const { user, logout } = useAuth();

  return (
    <>
      <header>
        <Link to="/" className="brand">
          <span className="brand-mark">C</span>
          <span>CURTAIN.</span>
        </Link>
        <nav>
          <NavLink end to="/">Home</NavLink>
          <NavLink to="/now-showing">Now showing</NavLink>
          <NavLink to="/coming-soon">Coming soon</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          {user ? (
            <>
              <NavLink to="/bookings">My bookings</NavLink>
              <span className="welcome">Hi, {user.name}</span>
              {user.role === 'admin' && <NavLink to="/admin">Admin studio</NavLink>}
              <button className="nav-button" onClick={logout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink className={({ isActive }) => `join-link${isActive ? ' active' : ''}`} to="/register">Join now</NavLink>
            </>
          )}
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/now-showing" element={<NowShowing />} />
        <Route path="/coming-soon" element={<ComingSoon />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/movies/:id" element={<MovieDetail />} />
        <Route path="/showtimes/:id" element={<Showtime />} />
        <Route path="/bookings" element={<MyBookings />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>

      <Footer />
    </>
  );
}
