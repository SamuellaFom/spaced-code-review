import { ReviewCard } from '../entities/ReviewCard';
import { CalendarDate } from '../value-objects/CalendarDate';
import { ReviewSchedulingPolicy, reviewIntervalInDays } from './ReviewSchedulingPolicy';

export class LastReviewSchedulingPolicy implements ReviewSchedulingPolicy {
  public isDue(card: ReviewCard, date: CalendarDate): boolean {
    if (card.level.isStabilized) {
      return false;
    }
    if (card.lastReviewDate === null) {
      return true;
    }
    const nextReviewDate = CalendarDate.parse(card.lastReviewDate).plusDays(
      reviewIntervalInDays(card.level),
    );
    return !date.isBefore(nextReviewDate);
  }
}
