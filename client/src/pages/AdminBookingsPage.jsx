import { useEffect, useState } from 'react';
import { getAuthToken } from '../utils/auth.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getErrorMessage(body, status) {
  if (typeof body?.message === 'string') {
    return body.message;
  }
  if (Array.isArray(body?.message)) {
    return body.message.join(' ');
  }
  return `Bookings could not be loaded (HTTP ${status}).`;
}

function formatDateTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const token = getAuthToken();

    async function loadBookings() {
      setLoading(true);
      setError('');

      if (!token) {
        setError('Your sign-in token is not available. Please sign in again.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/admin/bookings`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        const body = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(getErrorMessage(body, response.status));
        }
        if (!Array.isArray(body)) {
          throw new Error('The server returned an unexpected booking list.');
        }
        if (!controller.signal.aborted) {
          setBookings(body);
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.message || 'Bookings could not be loaded.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBookings();
    return () => controller.abort();
  }, [retry]);

  return (
    <section className="admin-page page-shell">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Library administration</p>
          <h1>Space bookings</h1>
          <p className="page-description">
            Review the upcoming and past space bookings.
          </p>
        </div>
      </div>

      {error ? (
        <div className="state-panel admin-state-panel" role="alert">
          <p>{error}</p>
          <button
            className="button button-dark"
            type="button"
            onClick={() => setRetry((current) => current + 1)}
          >
            Try again
          </button>
        </div>
      ) : loading ? (
        <div className="admin-state" role="status" aria-busy="true">
          Loading bookings…
        </div>
      ) : bookings.length === 0 ? (
        <div className="state-panel empty-panel">
          <h2>No bookings yet.</h2>
          <p>Submitted bookings will appear here.</p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Patron</th>
                <th scope="col">Space</th>
                <th scope="col">Starts</th>
                <th scope="col">Ends</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <strong>{booking.user.name}</strong>
                    <span>{booking.user.email}</span>
                  </td>
                  <td>{booking.space.name}</td>
                  <td>{formatDateTime(booking.startAt)}</td>
                  <td>{formatDateTime(booking.endAt)}</td>
                  <td>
                    <span
                      className={`status-pill status-${booking.status.toLowerCase()}`}
                    >
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
