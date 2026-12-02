import { Link, Route, Routes } from 'react-router-dom';
import AdminRoute from './components/AdminRoute.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import BookDetail from './pages/BookDetail.jsx';
import AdminBookingsPage from './pages/AdminBookingsPage.jsx';
import AdminBorrowRequestsPage from './pages/AdminBorrowRequestsPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';

export default function App() {
  return (
    <ReadingListProvider>
      <>
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="/reading-list" element={<ReadingListPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/admin/borrow-requests"
              element={
                <AdminRoute>
                  <AdminBorrowRequestsPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/bookings"
              element={
                <AdminRoute>
                  <AdminBookingsPage />
                </AdminRoute>
              }
            />
            <Route
              path="/space-booking"
              element={
                <ProtectedRoute>
                  <SpaceBookingPage />
                </ProtectedRoute>
              }
            />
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
    </ReadingListProvider>
  );
}
