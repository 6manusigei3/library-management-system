import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadBook() {
      setBook(null);
      setError('');
      if (!id || !id.trim()) {
        setError('This book address is not valid.');
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(
          `${API_URL}/books/${encodeURIComponent(id)}`,
          { signal: controller.signal },
        );
        const body = await response.json().catch(() => null);
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('We couldn’t find a book with that ID.');
          }
          throw new Error(
            typeof body?.message === 'string'
              ? body.message
              : `Book details could not be loaded (HTTP ${response.status}).`,
          );
        }
        if (!body || typeof body.title !== 'string') {
          throw new Error('The server returned unexpected book details.');
        }
        if (controller.signal.aborted) {
          return;
        }
        setBook(body);
      } catch (requestError) {
        if (!controller.signal.aborted && requestError.name !== 'AbortError') {
          setError(requestError.message || 'Book details could not be loaded.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBook();
    return () => controller.abort();
  }, [id]);

  return (
    <section className="detail-page page-shell">
      <Link className="back-link" to="/">
        <span aria-hidden="true">←</span> Back to the collection
      </Link>

      {loading ? (
        <div className="detail-loading" role="status" aria-busy="true">
          <div className="detail-skeleton-cover skeleton-shimmer" />
          <div className="detail-skeleton-copy">
            <div className="skeleton-meta skeleton-shimmer" />
            <div className="detail-skeleton-title skeleton-shimmer" />
            <div className="skeleton-author skeleton-shimmer" />
            <span className="visually-hidden">Loading book details…</span>
          </div>
        </div>
      ) : error ? (
        <div className="state-panel detail-error" role="alert">
          <span className="state-icon" aria-hidden="true">
            !
          </span>
          <h1>We couldn’t open this book.</h1>
          <p>{error}</p>
          <Link className="button button-dark" to="/">
            Return to the catalogue
          </Link>
        </div>
      ) : (
        <article className="detail-layout">
          <div className="detail-cover-wrap">
            <div className="detail-cover cover-ochre" aria-hidden="true">
              <span className="cover-frame">
                <span className="cover-motif" />
              </span>
            </div>
            <p className="cover-caption">A story from the collection</p>
          </div>
          <div className="detail-copy">
            <p className="eyebrow">
              {book.genre?.name || 'From the collection'}
            </p>
            <h1>{book.title}</h1>
            <p className="detail-author">by {book.author}</p>
            <div className="detail-rule" />
            <dl className="book-facts">
              {book.publishedYear && (
                <div>
                  <dt>Published</dt>
                  <dd>{book.publishedYear}</dd>
                </div>
              )}
              {book.isbn && (
                <div>
                  <dt>ISBN</dt>
                  <dd>{book.isbn}</dd>
                </div>
              )}
              {Number.isInteger(book.totalCopies) && (
                <div>
                  <dt>Copies in collection</dt>
                  <dd>{book.totalCopies}</dd>
                </div>
              )}
            </dl>
            {Array.isArray(book.reviews) && book.reviews.length > 0 && (
              <section className="book-reviews" aria-label="Reader reviews">
                <h2>Reader notes</h2>
                <ul>
                  {book.reviews.map((review) => (
                    <li key={review.id}>
                      <span className="review-rating">
                        {review.rating} / 5
                      </span>
                      {review.comment && <p>{review.comment}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <Link className="button button-dark detail-return" to="/">
              Back to all books <span aria-hidden="true">→</span>
            </Link>
          </div>
        </article>
      )}
    </section>
  );
}
