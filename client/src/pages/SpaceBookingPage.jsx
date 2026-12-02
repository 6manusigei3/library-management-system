import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getAuthToken } from '../utils/auth.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getLocalDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getErrorMessage(body, status, resource) {
  if (typeof body?.message === 'string') {
    return body.message;
  }
  if (Array.isArray(body?.message)) {
    return body.message.join(' ');
  }
  return `${resource} could not be ${
    resource === 'Spaces' ? 'loaded' : 'submitted'
  } (HTTP ${status}).`;
}

export default function SpaceBookingPage() {
  const [values, setValues] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [spaces, setSpaces] = useState([]);
  const [spacesLoading, setSpacesLoading] = useState(true);
  const [spacesError, setSpacesError] = useState('');
  const [spaceRetry, setSpaceRetry] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    const token = getAuthToken();

    async function loadSpaces() {
      setSpacesLoading(true);
      setSpacesError('');

      if (!token) {
        setSpacesError(
          'Your sign-in token is not available. Please sign in again.',
        );
        setSpacesLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/spaces`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        const body = await response.json().catch(() => null);

        if (response.status === 401) {
          navigate('/login', {
            replace: true,
            state: {
              from: location,
              message:
                'Your session has ended. Sign in to view available spaces.',
            },
          });
          return;
        }
        if (!response.ok) {
          throw new Error(getErrorMessage(body, response.status, 'Spaces'));
        }
        if (
          !Array.isArray(body) ||
          body.some(
            (space) =>
              space === null ||
              typeof space !== 'object' ||
              typeof space.id !== 'string' ||
              typeof space.name !== 'string',
          )
        ) {
          throw new Error('The server returned an unexpected space list.');
        }
        if (!controller.signal.aborted) {
          setSpaces(body);
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setSpacesError(requestError.message || 'Spaces could not be loaded.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setSpacesLoading(false);
        }
      }
    }

    loadSpaces();
    return () => controller.abort();
  }, [location, navigate, spaceRetry]);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setError('');
    setSuccess('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (
      !values.spaceId ||
      !values.date ||
      !values.startTime ||
      !values.endTime
    ) {
      setError('Please complete each field before continuing.');
      return;
    }

    const startAt = new Date(`${values.date}T${values.startTime}`);
    const endAt = new Date(`${values.date}T${values.endTime}`);
    if (
      !Number.isFinite(startAt.getTime()) ||
      !Number.isFinite(endAt.getTime())
    ) {
      setError('Choose a valid booking date and time.');
      return;
    }
    if (startAt <= new Date()) {
      setError('Choose a start time in the future.');
      return;
    }
    if (endAt <= startAt) {
      setError('The end time must be later than the start time.');
      return;
    }

    const token = getAuthToken();
    if (!token) {
      navigate('/login', {
        state: {
          from: location,
          message: 'Your session has ended. Sign in to submit a booking.',
        },
      });
      return;
    }

    const booking = {
      spaceId: values.spaceId,
      startAt: startAt.toISOString(),
      endAt: endAt.toISOString(),
    };
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(booking),
      });
      const body = await response.json().catch(() => null);

      if (response.status === 401) {
        navigate('/login', {
          replace: true,
          state: {
            from: location,
            message: 'Your session has ended. Sign in to submit a booking.',
          },
        });
        return;
      }
      if (!response.ok) {
        throw new Error(getErrorMessage(body, response.status, 'Booking'));
      }
      if (typeof body?.id !== 'string') {
        throw new Error('The server returned an unexpected booking response.');
      }

      const selectedSpace = spaces.find(
        (space) => space.id === booking.spaceId,
      );
      setSuccess(
        `Your booking for ${selectedSpace?.name || 'the selected space'} was submitted.`,
      );
    } catch (requestError) {
      setError(requestError.message || 'Your booking could not be submitted.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="account-page page-shell">
      <div className="account-panel booking-panel">
        <p className="eyebrow">Make a little room</p>
        <h1>Space booking</h1>
        <p className="page-description">
          Choose an available space and a time that suits your day.
        </p>
        <p className="booking-demo-note">
          Space options and availability are loaded from the library booking
          service.
        </p>

        {spacesError && (
          <div className="form-error" role="alert">
            <p>{spacesError}</p>
            <button
              className="retry-link"
              type="button"
              onClick={() => setSpaceRetry((current) => current + 1)}
            >
              Try again
            </button>
            {!getAuthToken() && (
              <>
                {' '}
                <Link to="/login">Sign in</Link>
              </>
            )}
          </div>
        )}
        {!spacesLoading && !spacesError && spaces.length === 0 && (
          <p className="form-notice" role="status">
            No active spaces are configured yet. Please contact library staff.
          </p>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {success && (
          <p className="form-notice" role="status">
            {success}
          </p>
        )}

        <form
          className="account-form"
          onSubmit={handleSubmit}
          aria-busy={submitting || spacesLoading}
          noValidate
        >
          <label htmlFor="booking-space">Choose a space</label>
          <select
            id="booking-space"
            name="spaceId"
            value={values.spaceId}
            onChange={updateField}
            disabled={spacesLoading || submitting || spaces.length === 0}
            required
          >
            <option value="">
              {spacesLoading
                ? 'Loading spaces…'
                : spaces.length === 0
                  ? 'No spaces available'
                  : 'Select a space'}
            </option>
            {spaces.map((space) => (
              <option value={space.id} key={space.id}>
                {space.name}
              </option>
            ))}
          </select>

          <label htmlFor="booking-date">Booking date</label>
          <input
            id="booking-date"
            name="date"
            type="date"
            value={values.date}
            min={getLocalDate()}
            onChange={updateField}
            disabled={spacesLoading || submitting}
            required
          />

          <div className="booking-time-fields">
            <div>
              <label htmlFor="booking-start">Start time</label>
              <input
                id="booking-start"
                name="startTime"
                type="time"
                value={values.startTime}
                onChange={updateField}
                disabled={spacesLoading || submitting}
                required
              />
            </div>
            <div>
              <label htmlFor="booking-end">End time</label>
              <input
                id="booking-end"
                name="endTime"
                type="time"
                value={values.endTime}
                onChange={updateField}
                disabled={spacesLoading || submitting}
                required
              />
            </div>
          </div>

          <button
            className="button button-dark account-submit"
            type="submit"
            disabled={spacesLoading || submitting || spaces.length === 0}
          >
            {submitting
              ? 'Submitting booking…'
              : spacesLoading
                ? 'Loading spaces…'
                : 'Submit booking'}
          </button>
        </form>
      </div>
    </section>
  );
}
