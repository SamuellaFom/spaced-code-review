import { ReviewCard } from '../entities/ReviewCard';
import { CalendarDate } from '../value-objects/CalendarDate';
import { ReviewSchedulingPolicy, reviewIntervalInDays } from './ReviewSchedulingPolicy';

export class FixedCalendarSchedulingPolicy implements ReviewSchedulingPolicy {
  constructor(private readonly firstDay: CalendarDate) {}

  public isDue(card: ReviewCard, date: CalendarDate): boolean {
    if (card.level.isStabilized) {
      return false;
    }
    const dayNumber = date.daysSince(this.firstDay) + 1;
    return dayNumber % reviewIntervalInDays(card.level) === 0;
  }
}
