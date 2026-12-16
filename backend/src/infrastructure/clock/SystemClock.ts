import type { ClockPort, DateOnly } from '../../domain/ports/ClockPort';

/** Clock adapter backed by the host system's local calendar. */
export class SystemClock implements ClockPort {
  public today(): DateOnly {
    const now = new Date();
    const year = String(now.getFullYear()).padStart(4, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }
}
