import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { getAuthToken } from '../utils/auth.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getErrorMessage(body, status) {
  if (typeof body?.message === 'string') {
    return body.message;
  }
  if (Array.isArray(body?.message)) {
    return body.message.join(' ');
  }
  return `Borrow requests could not be submitted (HTTP ${status}).`;
}

export default function ReadingListPage() {
  const {
    readingList,
    readingListCount,
    removeBook: removeBookFromList,
    clearList,
  } = useReadingList();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  async function submitBorrowRequests() {
    const token = getAuthToken();
    if (!token) {
      navigate('/login', {
        state: {
          from: location,
          message: 'Sign in before submitting borrow requests.',
        },
      });
      return;
    }

    setSubmitting(true);
    setSubmitted(false);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_URL}/borrow-requests`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookIds: readingList.map((book) => book.id),
        }),
      });
      const body = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(getErrorMessage(body, response.status));
      }
      if (!Array.isArray(body) || body.length !== readingList.length) {
        throw new Error(
          'The server returned an unexpected borrow request response.',
        );
      }

      setSubmitted(true);
      setSuccess(
        `Borrow requests submitted for ${body.length} ${body.length === 1 ? 'book' : 'books'}.`,
      );
    } catch (requestError) {
      setError(
        requestError.message || 'Borrow requests could not be submitted.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleRemoveBook(bookId) {
    setSubmitted(false);
    setError('');
    setSuccess('');
    removeBookFromList(bookId);
  }

  function handleClearList() {
    setSubmitted(false);
    setError('');
    setSuccess('');
    clearList();
  }

  return (
    <section className="reading-list-page page-shell">
      <div className="page-heading reading-list-heading">
        <div>
          <p className="eyebrow">Saved for a quieter moment</p>
          <h1>Your reading list</h1>
          <p className="page-description">
            Keep the stories you want to return to close at hand.
          </p>
        </div>
        {readingListCount > 0 && (
          <div className="reading-list-actions">
            <button
              className="button button-dark"
              type="button"
              onClick={submitBorrowRequests}
              disabled={submitting || submitted}
            >
              {submitting
                ? 'Submitting requests…'
                : submitted
                  ? 'Requests submitted'
                  : `Request ${readingListCount} ${readingListCount === 1 ? 'book' : 'books'}`}
            </button>
            <button
              className="button button-outline"
              type="button"
              onClick={handleClearList}
            >
              Clear list
            </button>
          </div>
        )}
      </div>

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

      {readingList.length === 0 ? (
        <div className="state-panel reading-list-empty">
          <span className="empty-flower" aria-hidden="true">
            ✳
          </span>
          <h2>Your next favorite is waiting.</h2>
          <p>
            Save books from the catalogue and they’ll be gathered here for you.
          </p>
          <Link className="button button-dark" to="/#catalog">
            Browse the collection <span aria-hidden="true">→</span>
          </Link>
        </div>
      ) : (
        <ul className="reading-list-items">
          {readingList.map((book) => (
            <li className="reading-list-item" key={book.id}>
              <div className="reading-list-copy">
                {book.genre?.name && (
                  <p className="reading-list-genre">{book.genre.name}</p>
                )}
                <h2>
                  <Link to={`/books/${encodeURIComponent(book.id)}`}>
                    {book.title}
                  </Link>
                </h2>
                <p className="reading-list-author">by {book.author}</p>
              </div>
              <button
                className="button button-outline reading-list-remove"
                type="button"
                onClick={() => handleRemoveBook(book.id)}
                aria-label={`Remove ${book.title} from your reading list`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
