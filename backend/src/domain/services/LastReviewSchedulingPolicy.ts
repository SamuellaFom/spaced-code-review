import { ReviewCard } from '../entities/ReviewCard';
import { CalendarDate } from '../value-objects/CalendarDate';
import { Level } from '../value-objects/Level';
import { ReviewSchedulingPolicy, reviewIntervalInDays } from './ReviewSchedulingPolicy';

export class LastReviewSchedulingPolicy implements ReviewSchedulingPolicy {
  public isDue(card: ReviewCard, date: CalendarDate): boolean {
    if (card.level.isStabilized) {
      return false;
    }
    if (card.lastReviewDate === null) {
      return true;
    }
    return !date.isBefore(this.nextReviewDate(card.lastReviewDate, card.level));
  }

  private nextReviewDate(lastReviewDate: string, level: Level): CalendarDate {
    return CalendarDate.parse(lastReviewDate).plusDays(reviewIntervalInDays(level));
  }
}
