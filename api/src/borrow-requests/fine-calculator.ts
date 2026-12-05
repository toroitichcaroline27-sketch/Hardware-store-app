const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (ratePerDay < 0) {
    throw new RangeError('ratePerDay must not be negative');
  }
  const lateMs = returnDate.getTime() - dueDate.getTime();
  if (lateMs <= 0) return 0; // on time or early: no fine
  const daysLate = Math.ceil(lateMs / MS_PER_DAY); // a started day counts as a full day
  return daysLate * ratePerDay;
}