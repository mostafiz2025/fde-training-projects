import { HttpException } from '@nestjs/common';
import { FieldError, MESSAGES } from '../domain/messages';

/** Every refusal has a plain message and, when fields caused it, their messages. */
export class AppError extends HttpException {
  constructor(status: number, message: string, errors?: FieldError[]) {
    super({ message, ...(errors ? { errors } : {}) }, status);
  }
}

export const invalid = (errors: FieldError[]) => new AppError(422, 'Check the marked fields.', errors);
export const unauthorized = (message = 'Sign in to continue.') => new AppError(401, message);
export const forbidden = () => new AppError(403, 'You may not do this.');
export const notFound = () => new AppError(404, 'Not found.');
export const notPending = () => new AppError(409, MESSAGES.notPending);
