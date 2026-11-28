import { Link, Route, Routes } from 'react-router-dom';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage.jsx';

function Navigation() {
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
            Browse books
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

export default function App() {
  return (
    <>
      <Navigation />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route
            path="*"
            element={
              <section className="page-shell not-found-page">
                <p className="eyebrow">A wrong turn</p>
                <h1>We couldn’t find that page.</h1>
                <Link className="text-link" to="/">
                  Return to the catalogue <span aria-hidden="true">→</span>
                </Link>
              </section>
            }
          />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="page-shell footer-inner">
          <span className="footer-brand">MyOasis</span>
          <span>Your little escape into a world of stories.</span>
        </div>
      </footer>
    </>
  );
}
