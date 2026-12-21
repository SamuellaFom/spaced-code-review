import type { CalendarDate } from '../value-objects/CalendarDate';

/** Provides the business date without coupling the domain to the system clock. */
export interface ClockPort {
  today(): CalendarDate;
}
