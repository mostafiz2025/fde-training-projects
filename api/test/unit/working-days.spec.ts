import { countWorkingDays, dhakaDate, isRealDate } from '../../src/domain/dates';

describe('working days (BR-01)', () => {
  it('QA-09 counts Thursday to Monday as 3 working days', () => {
    expect(countWorkingDays('2026-12-17', '2026-12-21')).toBe(3);
  });

  it('counts a weekend alone as 0 days', () => {
    expect(countWorkingDays('2026-12-18', '2026-12-19')).toBe(0);
  });

  it('counts a single working day as 1', () => {
    expect(countWorkingDays('2026-12-20', '2026-12-20')).toBe(1);
  });
});

describe('dates', () => {
  it('takes today from Dhaka, which is a day ahead of UTC late in the evening', () => {
    expect(dhakaDate(new Date('2026-12-12T17:59:59Z'))).toBe('2026-12-12');
    expect(dhakaDate(new Date('2026-12-12T18:00:00Z'))).toBe('2026-12-13');
  });

  it.each(['2026-02-30', '2026-13-01', '12/12/2026', '', null, 20261212])('refuses %p as a date', (value) => {
    expect(isRealDate(value)).toBe(false);
  });

  it('accepts a real date', () => {
    expect(isRealDate('2028-02-29')).toBe(true);
  });
});
