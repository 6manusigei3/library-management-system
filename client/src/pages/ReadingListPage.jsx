import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { readingList, readingListCount, removeBook, clearList } =
    useReadingList();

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
          <button
            className="button button-outline"
            type="button"
            onClick={clearList}
          >
            Clear list
          </button>
        )}
      </div>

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
                onClick={() => removeBook(book.id)}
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
