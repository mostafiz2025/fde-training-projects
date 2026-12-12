import { Injectable } from '@nestjs/common';
import { dhakaDate } from './dates';

/** The one place that says what "now" and "today" are. */
@Injectable()
export class Clock {
  now(): Date {
    return new Date();
  }

  today(): string {
    return dhakaDate(this.now());
  }
}
