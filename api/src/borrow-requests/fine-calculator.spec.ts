import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const due = new Date('2026-12-10T12:00:00Z');

  it('returns 0 for an on-time return', () => {
    expect(calculateFine(due, new Date('2026-12-10T09:00:00Z'), 10)).toBe(0);
  });

  it('returns 0 when returned exactly at the due date', () => {
    expect(calculateFine(due, due, 10)).toBe(0);
  });

  it('charges per day for a late return', () => {
    expect(calculateFine(due, new Date('2026-12-13T12:00:00Z'), 10)).toBe(30);
  });

  it('counts a started day as a full day', () => {
    expect(calculateFine(due, new Date('2026-12-10T13:00:00Z'), 10)).toBe(10);
  });
});