import type { ClockPort } from '../../domain/ports/ClockPort';
import { CalendarDate } from '../../domain/value-objects/CalendarDate';

/** Clock adapter backed by the host system's local calendar. */
export class SystemClock implements ClockPort {
  public today(): CalendarDate {
    const now = new Date();
    const year = String(now.getFullYear()).padStart(4, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return CalendarDate.parse(`${year}-${month}-${day}`);
  }
}
