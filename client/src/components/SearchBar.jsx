import { useEffect, useRef, useState } from 'react';

export default function SearchBar({ value, onSearch }) {
  const [inputValue, setInputValue] = useState(value);
  const timerRef = useRef(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(
    () => () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    },
    [],
  );

  function handleChange(event) {
    const nextValue = event.target.value;
    setInputValue(nextValue);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      onSearch(nextValue.trim());
      timerRef.current = null;
    }, 350);
  }

  function clearSearch() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setInputValue('');
    onSearch('');
  }

  return (
    <div className="search-box">
      <svg
        className="search-icon"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.2 4.2" />
      </svg>
      <label className="visually-hidden" htmlFor="book-search">
        Search by title or author
      </label>
      <input
        id="book-search"
        type="search"
        value={inputValue}
        onChange={handleChange}
        placeholder="Search by title or author"
        autoComplete="off"
      />
      {inputValue && (
        <button
          className="clear-search"
          type="button"
          onClick={clearSearch}
          aria-label="Clear search"
        >
          Clear
        </button>
      )}
      <span className="search-shortcut" aria-hidden="true">
        ⌕
      </span>
    </div>
  );
}
