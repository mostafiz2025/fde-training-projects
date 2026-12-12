import { Status } from './request-rules';

/**
 * The balance after a status change. Only approval reduces it (BR-03, BR-04).
 * Returns null when an approval would take it below zero. No date is checked,
 * so a pending request can be decided after its start date.
 */
export function balanceAfter(daysLeft: number, workingDays: number, next: Status): number | null {
  if (next !== 'APPROVED') return daysLeft;
  const remaining = daysLeft - workingDays;
  return remaining < 0 ? null : remaining;
}
