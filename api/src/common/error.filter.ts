import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { MESSAGES } from '../domain/messages';
import { AppError } from './errors';

/** Database constraints that refuse a second action made at the same moment. */
const CONSTRAINTS: [string, () => AppError][] = [
  ['request_no_overlap', () => new AppError(409, MESSAGES.overlap, [{ field: 'start_date', message: MESSAGES.overlap }])],
  ['balance_not_negative', () => new AppError(409, MESSAGES.notEnoughDays)],
  ['decision_request_key', () => new AppError(409, MESSAGES.notPending)],
  ['request_dates_ordered', () => dateError(MESSAGES.endBeforeStart)],
  ['request_one_year', () => dateError(MESSAGES.yearCrossing)],
];

function dateError(message: string): AppError {
  return new AppError(422, message, [{ field: 'end_date', message }]);
}

const unreadable = () => new AppError(422, 'The request could not be read.');

/** The body reader's errors, such as a body over the size limit, are not Nest exceptions. */
function isBodyError(error: unknown): boolean {
  const { type, status } = (error ?? {}) as { type?: unknown; status?: unknown };
  return typeof type === 'string' && typeof status === 'number' && status >= 400 && status < 500;
}

export function toHttpError(error: unknown): HttpException {
  if (error instanceof AppError) return error;
  if (error instanceof HttpException) {
    // A body that cannot be read is bad input like any other.
    const status = error.getStatus();
    if (status === 400 || status === 413) return unreadable();
    return new AppError(status, status === 404 ? 'Not found.' : 'The request was refused.');
  }
  if (isBodyError(error)) return unreadable();
  const details = error instanceof Error ? `${error.message} ${JSON.stringify((error as { meta?: unknown }).meta ?? '')}` : '';
  const match = CONSTRAINTS.find(([name]) => details.includes(name));
  return match ? match[1]() : new AppError(500, 'Something went wrong.');
}

@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger('Error');

  catch(error: unknown, host: ArgumentsHost): void {
    const answer = toHttpError(error);
    // Only the kind of error is logged: its message could hold personal data.
    if (answer.getStatus() === 500) this.logger.error(error instanceof Error ? error.name : 'Unknown error');
    host.switchToHttp().getResponse<Response>().status(answer.getStatus()).json(answer.getResponse());
  }
}
