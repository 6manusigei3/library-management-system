import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { getAuthToken } from '../utils/auth.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function AdminRoute({ children }) {
  const [access, setAccess] = useState({ status: 'checking', message: '' });
  const [retry, setRetry] = useState(0);
  const location = useLocation();

  useEffect(() => {
    const controller = new AbortController();
    const token = getAuthToken();

    if (!token) {
      setAccess({ status: 'unauthenticated', message: '' });
      return () => controller.abort();
    }

    async function checkLibrarianRole() {
      setAccess({ status: 'checking', message: '' });

      try {
        const response = await fetch(`${API_URL}/users/profile`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        const body = await response.json().catch(() => null);

        if (controller.signal.aborted) {
          return;
        }
        if (response.status === 401) {
          setAccess({ status: 'unauthenticated', message: '' });
          return;
        }
        if (!response.ok) {
          throw new Error(
            typeof body?.message === 'string'
              ? body.message
              : `Account access could not be checked (HTTP ${response.status}).`,
          );
        }
        if (body?.role !== 'LIBRARIAN') {
          setAccess({ status: 'forbidden', message: '' });
          return;
        }

        setAccess({ status: 'allowed', message: '' });
      } catch (error) {
        if (!controller.signal.aborted) {
          setAccess({
            status: 'error',
            message: error.message || 'Account access could not be checked.',
          });
        }
      }
    }

    checkLibrarianRole();
    return () => controller.abort();
  }, [retry]);

  if (access.status === 'checking') {
    return (
      <section
        className="page-shell admin-state"
        role="status"
        aria-busy="true"
      >
        Checking librarian access…
      </section>
    );
  }

  if (access.status === 'unauthenticated') {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
          message: 'Sign in with a librarian account to continue.',
        }}
      />
    );
  }

  if (access.status === 'forbidden') {
    return (
      <section className="page-shell admin-state">
        <p className="eyebrow">Librarian access required</p>
        <h1>This page is for library staff.</h1>
        <p className="page-description">
          Your account does not have permission to view administration pages.
        </p>
        <Link className="text-link" to="/">
          Return to the catalogue
        </Link>
      </section>
    );
  }

  if (access.status === 'error') {
    return (
      <section className="page-shell admin-state" role="alert">
        <p>{access.message}</p>
        <button
          className="button button-dark"
          type="button"
          onClick={() => setRetry((current) => current + 1)}
        >
          Try again
        </button>
      </section>
    );
  }

  return children;
}
