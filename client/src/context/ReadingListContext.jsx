import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';

const STORAGE_KEY = 'myoasis-reading-list';

export const ReadingListContext = createContext(null);

function isBook(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    value.id !== undefined &&
    value.id !== null
  );
}

function restoreReadingList() {
  if (typeof window === 'undefined') {
    return [];
  }

  let savedList;

  try {
    savedList = window.localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.error('Unable to read the reading list from localStorage.', error);
    return [];
  }

  if (savedList === null) {
    return [];
  }

  let parsedList;

  try {
    parsedList = JSON.parse(savedList);
  } catch (error) {
    console.error('Unable to parse the saved reading list.', error);
    return [];
  }

  if (!Array.isArray(parsedList)) {
    console.error('The saved reading list is not an array.');
    return [];
  }

  return parsedList.reduce((books, book) => {
    if (isBook(book) && !books.some((savedBook) => savedBook.id === book.id)) {
      books.push(book);
    }

    return books;
  }, []);
}

function readingListReducer(readingList, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      if (
        !isBook(action.book) ||
        readingList.some((book) => book.id === action.book.id)
      ) {
        return readingList;
      }

      return [...readingList, action.book];
    case 'REMOVE_BOOK':
      return readingList.filter((book) => book.id !== action.bookId);
    case 'CLEAR_LIST':
      return [];
    default:
      return readingList;
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    restoreReadingList,
  );

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
    } catch (error) {
      console.error('Unable to save the reading list to localStorage.', error);
    }
  }, [readingList]);

  const contextValue = useMemo(
    () => ({
      readingList,
      readingListCount: readingList.length,
      addBook: (book) => dispatch({ type: 'ADD_BOOK', book }),
      removeBook: (bookId) => dispatch({ type: 'REMOVE_BOOK', bookId }),
      clearList: () => dispatch({ type: 'CLEAR_LIST' }),
    }),
    [readingList],
  );

  return (
    <ReadingListContext.Provider value={contextValue}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);

  if (context === null) {
    throw new Error('useReadingList must be used within a ReadingListProvider.');
  }

  return context;
}
