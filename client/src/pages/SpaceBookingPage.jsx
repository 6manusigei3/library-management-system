import { useState } from 'react';

const SPACES = ['Quiet Study Room', 'Group Study Table', 'Reading Lounge'];

function getLocalDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function SpaceBookingPage() {
  const [values, setValues] = useState({
    space: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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

    if (!values.space || !values.date || !values.startTime || !values.endTime) {
      setError('Please complete each field before continuing.');
      return;
    }
    if (values.date < getLocalDate()) {
      setError('Choose today or a future date.');
      return;
    }
    if (values.endTime <= values.startTime) {
      setError('The end time must be later than the start time.');
      return;
    }

    const booking = { ...values };
    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 300));
    setSuccess(
      `Your ${booking.space} request for ${booking.date}, ${booking.startTime}–${booking.endTime}, is ready. This demo does not submit or save bookings.`,
    );
    setSubmitting(false);
  }

  return (
    <section className="account-page page-shell">
      <div className="account-panel booking-panel">
        <p className="eyebrow">Make a little room</p>
        <h1>Space booking</h1>
        <p className="page-description">
          Choose a space and a time that suits your day.
        </p>
        <p className="booking-demo-note">
          This is a frontend-only form. Space options are examples; requests are
          not sent to or saved by a booking service.
        </p>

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

        <form className="account-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="booking-space">Choose a space</label>
          <select
            id="booking-space"
            name="space"
            value={values.space}
            onChange={updateField}
            disabled={submitting}
            required
          >
            <option value="">Select a space</option>
            {SPACES.map((space) => (
              <option value={space} key={space}>
                {space}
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
            disabled={submitting}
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
                disabled={submitting}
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
                disabled={submitting}
                required
              />
            </div>
          </div>

          <button
            className="button button-dark account-submit"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Preparing request…' : 'Prepare booking request'}
          </button>
        </form>
      </div>
    </section>
  );
}
