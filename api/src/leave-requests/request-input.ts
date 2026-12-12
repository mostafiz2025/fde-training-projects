import { asFields, Fields, isUuid, requireDate, requireText } from '../common/input';
import { FieldError, MESSAGES } from '../domain/messages';

export interface PeriodInput {
  leaveTypeId: string;
  startDate: string;
  endDate: string;
}

/** The three fields that a preview and a new request share. */
export function readPeriod(body: unknown, errors: FieldError[]): PeriodInput & { fields: Fields } {
  const fields = asFields(body);
  const leaveTypeId = isUuid(fields.leave_type) ? fields.leave_type : '';
  if (!leaveTypeId) errors.push({ field: 'leave_type', message: MESSAGES.leaveType });
  const startDate = requireDate(fields, 'start_date', MESSAGES.startRequired, errors);
  const endDate = requireDate(fields, 'end_date', MESSAGES.endRequired, errors);
  return { fields, leaveTypeId, startDate, endDate };
}

export function readNewRequest(body: unknown, errors: FieldError[]) {
  const { fields, ...period } = readPeriod(body, errors);
  const reason = requireText(fields, 'reason', MESSAGES.reason, errors);
  return { ...period, reason };
}
