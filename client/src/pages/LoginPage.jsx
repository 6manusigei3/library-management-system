import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { storeAuthToken } from '../utils/auth.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getErrorMessage(body, status) {
  if (typeof body?.message === 'string') {
    return body.message;
  }
  if (Array.isArray(body?.message)) {
    return body.message.join(' ');
  }
  return `Login failed (HTTP ${status}).`;
}

export default function LoginPage() {
  const [values, setValues] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: values.email.trim(),
          password: values.password,
        }),
      });
      const body = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(getErrorMessage(body, response.status));
      }
      if (typeof body?.access_token !== 'string' || !body.access_token) {
        throw new Error('The server did not return an authentication token.');
      }
      if (!storeAuthToken(body.access_token)) {
        setError('Your browser could not save the sign-in token. Please check storage settings and try again.');
        return;
      }

      navigate(location.state?.from || '/', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'We could not sign you in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="account-page page-shell">
      <div className="account-panel">
        <p className="eyebrow">Welcome back</p>
        <h1>Come on in.</h1>
        <p className="page-description">
          Sign in to continue to your library spaces.
        </p>

        {location.state?.message && (
          <p className="form-notice" role="status">
            {location.state.message}
          </p>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <form className="account-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            name="email"
            type="email"
            value={values.email}
            onChange={updateField}
            autoComplete="email"
            maxLength={254}
            required
          />

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            name="password"
            type="password"
            value={values.password}
            onChange={updateField}
            autoComplete="current-password"
            minLength={8}
            maxLength={72}
            required
          />

          <button
            className="button button-dark account-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="account-switch">
          New to MyOasis? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </section>
  );
}
