import { useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('title');
  const [genres, setGenres] = useState([]);
  const [genreError, setGenreError] = useState('');
  const [genreRetry, setGenreRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadGenres() {
      setGenreError('');
      try {
        const response = await fetch(`${API_URL}/genres`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Genres could not be loaded (HTTP ${response.status}).`);
        }
        const result = await response.json();
        if (!Array.isArray(result)) {
          throw new Error('The server returned an unexpected genre list.');
        }
        if (controller.signal.aborted) {
          return;
        }
        setGenres(result);
      } catch (error) {
        if (!controller.signal.aborted && error.name !== 'AbortError') {
          setGenreError(error.message || 'Genres could not be loaded.');
        }
      }
    }

    loadGenres();
    return () => controller.abort();
  }, [genreRetry]);

  function updateSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function updateGenre(value) {
    setGenreId(value);
    setPage(1);
  }

  return (
    <>
      <section className="hero">
        <div className="page-shell hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-line" />
              A reading sanctuary
            </p>
            <h1>
              Your little escape
              <br />
              <span>into a world of stories.</span>
            </h1>
            <p className="hero-description">
              Wander through the collection, follow a thread of curiosity, and
              find a story to make your own.
            </p>
            <a className="hero-link" href="#catalog">
              Find your next read <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-sun" />
            <div className="art-window">
              <div className="art-shelf shelf-one">
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="art-shelf shelf-two">
                <i />
                <i />
                <i />
              </div>
              <div className="art-plant">
                <i />
                <i />
                <i />
                <b />
              </div>
            </div>
            <span className="art-caption">a quiet place to begin</span>
          </div>
        </div>
      </section>

      <section className="catalog-section" id="catalog">
        <div className="page-shell">
          <div className="catalog-heading">
            <div>
              <p className="eyebrow">A moment away from somewhere else</p>
              <h2>Find your next escape</h2>
            </div>
            <p className="catalog-note">
              A good story always knows the way.
            </p>
          </div>

          <div className="catalog-tools">
            <SearchBar value={search} onSearch={updateSearch} />
            <label className="sort-control">
              <span>Sort by</span>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                aria-label="Sort books on this page"
              >
                <option value="title">Title</option>
                <option value="author">Author</option>
              </select>
            </label>
          </div>

          <div className="genre-filter" aria-label="Filter books by genre">
            <span className="filter-label">Explore by genre</span>
            <div className="genre-options">
              <button
                className={`genre-chip ${genreId === '' ? 'is-selected' : ''}`}
                type="button"
                aria-pressed={genreId === ''}
                onClick={() => updateGenre('')}
              >
                All books
              </button>
              {genres.map((genre) => (
                <button
                  className={`genre-chip ${genreId === genre.id ? 'is-selected' : ''}`}
                  type="button"
                  aria-pressed={genreId === genre.id}
                  key={genre.id}
                  onClick={() => updateGenre(genre.id)}
                >
                  {genre.name}
                </button>
              ))}
            </div>
          </div>
          {genreError && (
            <div className="inline-error" role="alert">
              <span>{genreError}</span>
              <button
                className="retry-link"
                type="button"
                onClick={() => setGenreRetry((attempt) => attempt + 1)}
              >
                Try again
              </button>
            </div>
          )}

          <BookGrid
            search={search}
            genreId={genreId}
            page={page}
            onPageChange={setPage}
            sortBy={sortBy}
          />
        </div>
      </section>
    </>
  );
}
