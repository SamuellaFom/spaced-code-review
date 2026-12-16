/** A calendar date encoded as YYYY-MM-DD, without a time or timezone. */
export type DateOnly = string;

/**
 * Provides the business date without coupling the domain to the system clock.
 */
export interface ClockPort {
  today(): DateOnly;
}
