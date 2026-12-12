/** Leave dates are calendar dates written as YYYY-MM-DD. */
const DAY_MS = 24 * 60 * 60 * 1000;
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const WEEKEND_DAYS = [5, 6]; // Friday and Saturday

export function isRealDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && toDateText(parsed) === value;
}

export function toDateText(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function fromDateText(value: string): Date {
  return new Date(`${value}T00:00:00Z`);
}

/** The calendar date in Dhaka (UTC+6, no daylight saving) at the given moment. */
export function dhakaDate(moment: Date): string {
  return toDateText(new Date(moment.getTime() + DHAKA_OFFSET_MS));
}

export function yearOf(value: string): number {
  return Number(value.slice(0, 4));
}

/** Both ends are included. */
export function countWorkingDays(start: string, end: string): number {
  let count = 0;
  for (let time = fromDateText(start).getTime(); time <= fromDateText(end).getTime(); time += DAY_MS) {
    if (!WEEKEND_DAYS.includes(new Date(time).getUTCDay())) count += 1;
  }
  return count;
}
