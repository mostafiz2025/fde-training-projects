import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

interface ReplyLike {
  status(code: number): { json(body: unknown): void };
}

/** Turns every error into the same JSON shape: { success: false, error }. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const reply = host.switchToHttp().getResponse<ReplyLike>();
    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const body = exception.getResponse();
      message =
        typeof body === 'string'
          ? body
          : ((body as { message?: string | string[] }).message ?? exception.message);
      // Rule errors are expected, so they are logged as warnings with the code and the message only.
      // The request body is never logged, so passwords and phone numbers stay out of the log.
      this.logger.warn(`${statusCode} ${Array.isArray(message) ? message.join(', ') : message}`);
    } else {
      this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    }

    reply.status(statusCode).json({
      success: false,
      error: { statusCode, message },
    });
  }
}
