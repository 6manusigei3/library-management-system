const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (
    !(dueDate instanceof Date) ||
    !(returnDate instanceof Date) ||
    !Number.isFinite(dueDate.getTime()) ||
    !Number.isFinite(returnDate.getTime())
  ) {
    throw new RangeError('Due date and return date must be valid dates.');
  }

  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError('Fine rate must be a non-negative finite number.');
  }

  const overdueMilliseconds = returnDate.getTime() - dueDate.getTime();
  if (overdueMilliseconds <= 0) {
    return 0;
  }

  const overdueDays = Math.ceil(overdueMilliseconds / MILLISECONDS_PER_DAY);
  return overdueDays * ratePerDay;
}
