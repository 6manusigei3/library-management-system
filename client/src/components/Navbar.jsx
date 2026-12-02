import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { readingListCount } = useReadingList();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === '/' && location.hash === '#catalog') {
      document
        .getElementById('catalog')
        ?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash, location.pathname]);

  return (
    <header className="site-header">
      <nav className="navigation page-shell" aria-label="Main navigation">
        <Link className="brand" to="/" aria-label="MyOasis home">
          <span className="brand-emblem" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M7 8.5c3.4-.7 6.3.2 9 2.4 2.7-2.2 5.6-3.1 9-2.4v15c-3.7-.7-6.6.1-9 2.2-2.4-2.1-5.3-2.9-9-2.2v-15Z" />
              <path d="M16 11v14M16 18c-.2-4.2-2.4-6.4-6.4-7.1.1 4.1 2.2 6.4 6.4 7.1Zm0 2c.2-4.2 2.4-6.4 6.4-7.1-.1 4.1-2.2 6.4-6.4 7.1Z" />
            </svg>
          </span>
          <span className="brand-name">
            My<span>Oasis</span>
          </span>
        </Link>
        <div className="nav-links">
          <Link className="nav-link" to="/#catalog">
            Browse Books
          </Link>
          <Link className="nav-link nav-reading-link" to="/reading-list">
            Reading List{' '}
            <span className="nav-reading-count">{readingListCount}</span>
          </Link>
          <Link className="nav-link" to="/login">
            Login
          </Link>
          <Link className="nav-link" to="/space-booking">
            Space Booking
          </Link>
          <Link className="nav-link" to="/admin/borrow-requests">
            Admin Requests
          </Link>
          <Link className="nav-link" to="/admin/bookings">
            Admin Bookings
          </Link>
          <span className="nav-note">
            <span className="status-dot" aria-hidden="true" />
            Your neighborhood library
          </span>
        </div>
      </nav>
    </header>
  );
}
