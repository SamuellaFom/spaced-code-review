import type { ClockPort } from '../../src/domain/ports/ClockPort';
import type { CalendarDate } from '../../src/domain/value-objects/CalendarDate';

/** Test double: always returns the date given at construction. */
export class FixedClock implements ClockPort {
  public constructor(private readonly date: CalendarDate) {}

  public today(): CalendarDate {
    return this.date;
  }
}
