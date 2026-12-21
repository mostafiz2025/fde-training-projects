import { ParseUUIDPipe, UnprocessableEntityException } from '@nestjs/common';

/** A path id that is not a UUID answers 422 and names the id, instead of a bare 400. */
export const UuidParam = new ParseUUIDPipe({
  exceptionFactory: () => new UnprocessableEntityException('id must be a UUID'),
});
