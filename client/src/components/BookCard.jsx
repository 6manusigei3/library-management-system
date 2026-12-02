import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const coverStyles = ['cover-ochre', 'cover-rose', 'cover-sage', 'cover-blue'];

export default function BookCard({ book }) {
  const { readingList, addBook } = useReadingList();
  const isSaved = readingList.some((savedBook) => savedBook.id === book.id);
  const coverStyle =
    coverStyles[
      Array.from(book.id || book.title).reduce(
        (total, character) => total + character.charCodeAt(0),
        0,
      ) % coverStyles.length
    ];

  return (
    <article className="book-card">
      <Link
        className={`book-cover ${coverStyle}`}
        to={`/books/${encodeURIComponent(book.id)}`}
        aria-label={`View ${book.title} by ${book.author}`}
      >
        <span className="cover-frame" aria-hidden="true">
          <span className="cover-motif" />
        </span>
      </Link>
      <div className="book-card-info">
        <div className="book-card-meta">
          {book.genre?.name && <span>{book.genre.name}</span>}
          {book.publishedYear && <span>{book.publishedYear}</span>}
        </div>
        <h3>
          <Link to={`/books/${encodeURIComponent(book.id)}`}>{book.title}</Link>
        </h3>
        <p className="book-author">{book.author}</p>
        <button
          className="book-save-button"
          type="button"
          onClick={() => addBook(book)}
          disabled={isSaved}
          aria-pressed={isSaved}
        >
          {isSaved ? 'In reading list' : 'Add to reading list'}
        </button>
        <Link
          className="card-arrow"
          to={`/books/${encodeURIComponent(book.id)}`}
          aria-label={`View details for ${book.title}`}
        >
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  );
}
