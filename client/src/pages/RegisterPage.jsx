import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getErrorMessage(body, status) {
  if (typeof body?.message === 'string') {
    return body.message;
  }
  if (Array.isArray(body?.message)) {
    return body.message.join(' ');
  }
  return `Registration failed (HTTP ${status}).`;
}

export default function RegisterPage() {
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!values.name.trim()) {
      setError('Enter your name.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
        }),
      });
      const body = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(getErrorMessage(body, response.status));
      }
      if (!body?.user) {
        throw new Error('The server returned an unexpected registration response.');
      }

      navigate('/login', {
        replace: true,
        state: { message: 'Your account is ready. Please sign in to continue.' },
      });
    } catch (requestError) {
      setError(requestError.message || 'We could not create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="account-page page-shell">
      <div className="account-panel">
        <p className="eyebrow">A place for your next chapter</p>
        <h1>Join MyOasis.</h1>
        <p className="page-description">
          Create an account to make room for more stories.
        </p>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <form className="account-form" onSubmit={handleSubmit}>
          <label htmlFor="register-name">Your name</label>
          <input
            id="register-name"
            name="name"
            type="text"
            value={values.name}
            onChange={updateField}
            autoComplete="name"
            maxLength={100}
            required
          />

          <label htmlFor="register-email">Email address</label>
          <input
            id="register-email"
            name="email"
            type="email"
            value={values.email}
            onChange={updateField}
            autoComplete="email"
            maxLength={254}
            required
          />

          <label htmlFor="register-password">Password</label>
          <input
            id="register-password"
            name="password"
            type="password"
            value={values.password}
            onChange={updateField}
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
          />

          <p className="form-hint">Use at least 8 characters.</p>
          <button
            className="button button-dark account-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="account-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </section>
  );
}
