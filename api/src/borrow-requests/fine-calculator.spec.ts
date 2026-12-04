import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-12-10T00:00:00.000Z');

  it('returns 0 for an on-time return', () => {
    expect(calculateFine(dueDate, new Date('2026-12-10T00:00:00.000Z'), 5)).toBe(0);
    expect(calculateFine(dueDate, new Date('2026-12-08T00:00:00.000Z'), 5)).toBe(0);
  });

  it('charges per started day for a late return', () => {
    expect(calculateFine(dueDate, new Date('2026-12-13T00:00:00.000Z'), 5)).toBe(15);
    expect(calculateFine(dueDate, new Date('2026-12-10T06:00:00.000Z'), 5)).toBe(5);
  });
});