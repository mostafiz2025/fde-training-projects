import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { Paged } from './paged';

/** Wraps every successful answer as { success: true, data }, and adds meta for a page of a list. */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next
      .handle()
      .pipe(
        map((data: unknown) =>
          data instanceof Paged
            ? { success: true, data: data.items, meta: data.meta }
            : { success: true, data },
        ),
      );
  }
}
