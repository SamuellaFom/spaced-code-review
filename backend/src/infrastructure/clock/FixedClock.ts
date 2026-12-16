import type { ClockPort, DateOnly } from '../../domain/ports/ClockPort';

/** Deterministic clock adapter intended for tests. */
export class FixedClock implements ClockPort {
  public constructor(private readonly date: DateOnly) {}

  public today(): DateOnly {
    return this.date;
  }
}
