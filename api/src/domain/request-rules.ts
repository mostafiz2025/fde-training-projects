import { countWorkingDays, yearOf } from './dates';
import { FieldError, MESSAGES } from './messages';

export type Status = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export interface Period {
  startDate: string;
  endDate: string;
}

export interface ExistingRequest extends Period {
  status: Status;
}

/** End date order (BR-07) and one calendar year (BR-08). */
export function checkPeriod({ startDate, endDate }: Period): FieldError[] {
  if (endDate < startDate) return [{ field: 'end_date', message: MESSAGES.endBeforeStart }];
  if (yearOf(startDate) !== yearOf(endDate)) {
    return [{ field: 'end_date', message: MESSAGES.yearCrossing }];
  }
  return [];
}

/** Checks made when a request is sent, apart from overlap: BR-03, BR-06, BR-07, BR-08. */
export function checkNewRequest(period: Period, today: string, daysLeft: number): FieldError[] {
  const errors: FieldError[] = [];
  if (period.startDate < today) errors.push({ field: 'start_date', message: MESSAGES.startPast });
  const periodErrors = checkPeriod(period);
  errors.push(...periodErrors);
  if (periodErrors.length === 0 && countWorkingDays(period.startDate, period.endDate) > daysLeft) {
    errors.push({ field: 'end_date', message: MESSAGES.notEnoughDays });
  }
  return errors;
}

/** BR-05: only pending and approved requests block, and both end dates count. */
export function overlaps(period: Period, existing: ExistingRequest[]): boolean {
  return existing.some(
    (other) =>
      (other.status === 'PENDING' || other.status === 'APPROVED') &&
      period.startDate <= other.endDate &&
      other.startDate <= period.endDate,
  );
}
