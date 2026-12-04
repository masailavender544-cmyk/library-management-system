const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Returns the fine for a book returned after its due date.
 * Each started day late is charged at ratePerDay. On time or early returns cost 0.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (returnDate.getTime() <= dueDate.getTime()) return 0;
  const daysLate = Math.ceil(
    (returnDate.getTime() - dueDate.getTime()) / MS_PER_DAY,
  );
  return daysLate * ratePerDay;
}