import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-01-10T12:00:00.000Z');

  it('returns zero when a book is returned on time', () => {
    expect(calculateFine(dueDate, dueDate, 2)).toBe(0);
  });

  it('calculates the fine for whole overdue days', () => {
    const returnDate = new Date('2026-01-13T12:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 2)).toBe(6);
  });

  it('counts a partial overdue day as one full day', () => {
    const returnDate = new Date('2026-01-10T12:00:01.000Z');

    expect(calculateFine(dueDate, returnDate, 2)).toBe(2);
  });

  it('returns zero when a book is returned early', () => {
    const returnDate = new Date('2026-01-09T12:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 2)).toBe(0);
  });

  it('accepts a zero rate', () => {
    const returnDate = new Date('2026-01-11T12:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 0)).toBe(0);
  });

  it('rejects invalid dates and negative rates', () => {
    expect(() => calculateFine(new Date(Number.NaN), dueDate, 1)).toThrow(
      RangeError,
    );
    expect(() => calculateFine(dueDate, dueDate, -1)).toThrow(RangeError);
  });
});
