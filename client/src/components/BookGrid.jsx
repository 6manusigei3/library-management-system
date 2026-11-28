import { useEffect, useMemo, useState } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const PAGE_SIZE = 10;

function getErrorMessage(body, status) {
  if (typeof body?.message === 'string') {
    return body.message;
  }
  if (Array.isArray(body?.message)) {
    return body.message.join(' ');
  }
  return `Books could not be loaded (HTTP ${status}).`;
}

function SkeletonCard({ index }) {
  return (
    <div
      className="skeleton-card"
      aria-hidden="true"
      style={{ '--skeleton-index': index }}
    >
      <div className="skeleton-cover skeleton-shimmer" />
      <div className="skeleton-meta skeleton-shimmer" />
      <div className="skeleton-title skeleton-shimmer" />
      <div className="skeleton-author skeleton-shimmer" />
    </div>
  );
}

export default function BookGrid({
  search,
  genreId,
  page,
  onPageChange,
  sortBy,
}) {
  const [result, setResult] = useState({
    data: [],
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    if (genreId) params.set('genreId', genreId);
    if (search) params.set('search', search);

    async function loadBooks() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/books?${params}`, {
          signal: controller.signal,
        });
        const body = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(getErrorMessage(body, response.status));
        }
        if (!body || !Array.isArray(body.data)) {
          throw new Error('The server returned an unexpected book list.');
        }
        if (controller.signal.aborted) {
          return;
        }
        setResult({
          data: body.data,
          total: Number.isFinite(body.total) ? body.total : body.data.length,
          page: Number.isFinite(body.page) ? body.page : page,
          limit: Number.isFinite(body.limit) ? body.limit : PAGE_SIZE,
          totalPages: Number.isFinite(body.totalPages) ? body.totalPages : 0,
        });
      } catch (requestError) {
        if (!controller.signal.aborted && requestError.name !== 'AbortError') {
          setError(requestError.message || 'Books could not be loaded.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBooks();
    return () => controller.abort();
  }, [search, genreId, page, retry]);

  const books = useMemo(() => {
    const sortedBooks = [...result.data];
    sortedBooks.sort((first, second) => {
      const firstValue = first[sortBy] || '';
      const secondValue = second[sortBy] || '';
      return firstValue.localeCompare(secondValue, undefined, {
        sensitivity: 'base',
      });
    });
    return sortedBooks;
  }, [result.data, sortBy]);

  const pageCount = Math.max(result.totalPages, 1);
  const firstItem = result.total ? (page - 1) * result.limit + 1 : 0;
  const lastItem = Math.min(page * result.limit, result.total);

  return (
    <section className="results-section" aria-label="Book results">
      <div className="results-heading">
        <h3>
          {loading || error
            ? 'The collection'
            : `${result.total} ${result.total === 1 ? 'book' : 'books'} to explore`}
        </h3>
        {!loading && !error && result.total > 0 && (
          <p>
            Showing {firstItem}–{lastItem}
            {sortBy === 'author' ? ' · sorted by author on this page' : ''}
          </p>
        )}
      </div>

      {error ? (
        <div className="state-panel error-panel" role="alert">
          <span className="state-icon" aria-hidden="true">
            !
          </span>
          <h3>Something got in the way.</h3>
          <p>{error}</p>
          <button
            className="button button-dark"
            type="button"
            onClick={() => setRetry((attempt) => attempt + 1)}
          >
            Try again
          </button>
        </div>
      ) : loading ? (
        <div
          className="book-grid"
          aria-label="Loading books"
          aria-busy="true"
          role="status"
        >
          {Array.from({ length: 8 }, (_, index) => (
            <SkeletonCard index={index} key={index} />
          ))}
          <span className="visually-hidden">Loading books…</span>
        </div>
      ) : books.length === 0 ? (
        <div className="state-panel empty-panel" role="status">
          <span className="empty-flower" aria-hidden="true">
            ✳
          </span>
          <h3>No books found just yet.</h3>
          <p>Try a different title, author, or genre and see what turns up.</p>
        </div>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <BookCard book={book} key={book.id} />
          ))}
        </div>
      )}

      {!loading && !error && result.totalPages > 1 && (
        <nav className="pagination" aria-label="Book results pages">
          <button
            className="page-button page-previous"
            type="button"
            onClick={() => onPageChange((currentPage) => currentPage - 1)}
            disabled={page <= 1}
            aria-label="Go to previous page"
          >
            <span aria-hidden="true">←</span> Previous
          </button>
          <div className="page-indicator" aria-live="polite">
            <span className="current-page">{page}</span>
            <span className="page-divider">/</span>
            <span>{pageCount}</span>
          </div>
          <button
            className="page-button page-next"
            type="button"
            onClick={() => onPageChange((currentPage) => currentPage + 1)}
            disabled={page >= pageCount}
            aria-label="Go to next page"
          >
            Next <span aria-hidden="true">→</span>
          </button>
        </nav>
      )}
    </section>
  );
}
