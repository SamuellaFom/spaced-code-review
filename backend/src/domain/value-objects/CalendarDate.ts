import { DomainError } from '../errors/DomainError';

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export class CalendarDate {
  private constructor(private readonly daysSinceEpoch: number) {}

  public static parse(isoDate: string): CalendarDate {
    if (!ISO_DATE_PATTERN.test(isoDate)) {
      throw new DomainError(`Date invalide : "${isoDate}" (format attendu : YYYY-MM-DD).`);
    }
    const [year, month, day] = isoDate.split('-').map(Number);
    const date = new CalendarDate(Date.UTC(year, month - 1, day) / MILLISECONDS_PER_DAY);

    if (date.toString() !== isoDate) {
      throw new DomainError(`Date inexistante : "${isoDate}".`);
    }
    return date;
  }

  public plusDays(days: number): CalendarDate {
    return new CalendarDate(this.daysSinceEpoch + days);
  }

  public daysSince(other: CalendarDate): number {
    return this.daysSinceEpoch - other.daysSinceEpoch;
  }

  public isBefore(other: CalendarDate): boolean {
    return this.daysSinceEpoch < other.daysSinceEpoch;
  }

  public equals(other: CalendarDate): boolean {
    return this.daysSinceEpoch === other.daysSinceEpoch;
  }

  public toString(): string {
    const timestamp = this.daysSinceEpoch * MILLISECONDS_PER_DAY;
    return new Date(timestamp).toISOString().slice(0, 10);
  }
}
