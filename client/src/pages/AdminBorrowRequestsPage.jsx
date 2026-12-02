import { useCallback, useEffect, useState } from 'react';
import { getAuthToken } from '../utils/auth.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getErrorMessage(body, status) {
  if (typeof body?.message === 'string') {
    return body.message;
  }
  if (Array.isArray(body?.message)) {
    return body.message.join(' ');
  }
  return `Borrow requests could not be loaded (HTTP ${status}).`;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString(undefined, { dateStyle: 'medium' });
}

function formatFine(value) {
  const fine = Number(value);
  return Number.isFinite(fine) ? fine.toFixed(2) : '0.00';
}

export default function AdminBorrowRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [updatingId, setUpdatingId] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const token = getAuthToken();

    async function loadRequests() {
      setLoading(true);
      setError('');

      if (!token) {
        setError('Your sign-in token is not available. Please sign in again.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/admin/borrow-requests`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        const body = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(getErrorMessage(body, response.status));
        }
        if (!Array.isArray(body)) {
          throw new Error(
            'The server returned an unexpected borrow request list.',
          );
        }
        if (!controller.signal.aborted) {
          setRequests(body);
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(
            requestError.message || 'Borrow requests could not be loaded.',
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadRequests();
    return () => controller.abort();
  }, [retry]);

  const updateStatus = useCallback(async (id, status) => {
    const token = getAuthToken();
    if (!token) {
      setActionError(
        'Your sign-in token is not available. Please sign in again.',
      );
      return;
    }

    setUpdatingId(id);
    setActionError('');

    try {
      const response = await fetch(
        `${API_URL}/admin/borrow-requests/${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status }),
        },
      );
      const body = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(getErrorMessage(body, response.status));
      }
      if (body?.id !== id || body.status !== status) {
        throw new Error(
          'The server returned an unexpected borrow request update.',
        );
      }
      setRequests((current) =>
        current.map((request) => (request.id === id ? body : request)),
      );
    } catch (requestError) {
      setActionError(
        requestError.message || 'The request could not be updated.',
      );
    } finally {
      setUpdatingId('');
    }
  }, []);

  return (
    <section className="admin-page page-shell">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Library administration</p>
          <h1>Borrow requests</h1>
          <p className="page-description">
            Review patron requests and record approvals, decisions, and returns.
          </p>
        </div>
      </div>

      {actionError && (
        <p className="form-error" role="alert">
          {actionError}
        </p>
      )}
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
          Loading borrow requests…
        </div>
      ) : requests.length === 0 ? (
        <div className="state-panel empty-panel">
          <h2>No borrow requests yet.</h2>
          <p>New patron requests will appear here.</p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Patron</th>
                <th scope="col">Book</th>
                <th scope="col">Status</th>
                <th scope="col">Due date</th>
                <th scope="col">Fine</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id}>
                  <td>
                    <strong>{request.user.name}</strong>
                    <span>{request.user.email}</span>
                  </td>
                  <td>
                    <strong>{request.book.title}</strong>
                    <span>{request.book.author}</span>
                  </td>
                  <td>
                    <span
                      className={`status-pill status-${request.status.toLowerCase()}`}
                    >
                      {request.status}
                    </span>
                  </td>
                  <td>{formatDate(request.dueDate)}</td>
                  <td>{formatFine(request.fineAmount)}</td>
                  <td>
                    <div className="admin-actions">
                      {request.status === 'PENDING' && (
                        <>
                          <button
                            className="admin-action"
                            type="button"
                            disabled={updatingId === request.id}
                            onClick={() => updateStatus(request.id, 'APPROVED')}
                          >
                            Approve
                          </button>
                          <button
                            className="admin-action admin-action-muted"
                            type="button"
                            disabled={updatingId === request.id}
                            onClick={() => updateStatus(request.id, 'REJECTED')}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {request.status === 'APPROVED' && (
                        <button
                          className="admin-action"
                          type="button"
                          disabled={updatingId === request.id}
                          onClick={() => updateStatus(request.id, 'RETURNED')}
                        >
                          Mark returned
                        </button>
                      )}
                    </div>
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
