import { DomainError } from '../errors/DomainError';
import { ReviewCard } from '../entities/ReviewCard';
import { CalendarDate } from '../value-objects/CalendarDate';
import { Level, LevelCode } from '../value-objects/Level';

export interface ReviewSchedulingPolicy {
  isDue(card: ReviewCard, date: CalendarDate): boolean;
}

const REVIEW_INTERVAL_IN_DAYS: Partial<Record<LevelCode, number>> = {
  LEVEL_1: 1,
  LEVEL_2: 2,
  LEVEL_3: 3,
  LEVEL_4: 5,
  LEVEL_5: 8,
  LEVEL_6: 13,
};

export function reviewIntervalInDays(level: Level): number {
  const interval = REVIEW_INTERVAL_IN_DAYS[level.code];
  if (interval === undefined) {
    throw new DomainError("Une fiche stabilisée n'a plus de délai de revue.");
  }
  return interval;
}
