import { describe, it, expect, beforeEach } from 'vitest';
import { reviewIntervalInDays } from '../../../src/domain/services/ReviewSchedulingPolicy';
import { FixedCalendarSchedulingPolicy } from '../../../src/domain/services/FixedCalendarSchedulingPolicy';
import { ReviewCard } from '../../../src/domain/entities/ReviewCard';
import { CalendarDate } from '../../../src/domain/value-objects/CalendarDate';
import { Level } from '../../../src/domain/value-objects/Level';
import { Metric } from '../../../src/domain/value-objects/Metric';
import { Threshold } from '../../../src/domain/value-objects/Threshold';
import { registerDefaultMetrics } from '../../../src/domain/value-objects/registerDefaultMetrics';
import { DomainError } from '../../../src/domain/errors/DomainError';

const FIRST_DAY = CalendarDate.parse('2026-12-01');

function day(dayNumber: number): CalendarDate {
  return FIRST_DAY.plusDays(dayNumber - 1);
}

function cardAt(levelCode: string): ReviewCard {
  return ReviewCard.restore({
    id: 'card-1',
    ownerId: 'user-1',
    module: 'src/order/OrderService.ts',
    metric: Metric.fromCode('CYCLOMATIC_COMPLEXITY'),
    threshold: Threshold.create(10),
    tags: [],
    level: Level.fromCode(levelCode),
    lastReviewDate: null,
  });
}

function dueDays(policy: FixedCalendarSchedulingPolicy, levelCode: string): number[] {
  const card = cardAt(levelCode);
  const days = Array.from({ length: 17 }, (_, index) => index + 1);
  return days.filter((dayNumber) => policy.isDue(card, day(dayNumber)));
}

describe('reviewIntervalInDays', () => {
  it('should follow the Fibonacci delays of the subject', () => {
    const intervals = ['LEVEL_1', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6'].map(
      (code) => reviewIntervalInDays(Level.fromCode(code)),
    );

    expect(intervals).toEqual([1, 2, 3, 5, 8, 13]);
  });

  it('should have no interval for a stabilized card', () => {
    expect(() => reviewIntervalInDays(Level.fromCode('STABILIZED'))).toThrow(DomainError);
  });
});

describe('FixedCalendarSchedulingPolicy', () => {
  const policy = new FixedCalendarSchedulingPolicy(FIRST_DAY);

  beforeEach(() => {
    Metric.clearRegistry();
    registerDefaultMetrics();
  });

  it('should reproduce the calendar table of the subject (days 1 to 17)', () => {
    expect(dueDays(policy, 'LEVEL_1')).toEqual(Array.from({ length: 17 }, (_, index) => index + 1));
    expect(dueDays(policy, 'LEVEL_2')).toEqual([2, 4, 6, 8, 10, 12, 14, 16]);
    expect(dueDays(policy, 'LEVEL_3')).toEqual([3, 6, 9, 12, 15]);
    expect(dueDays(policy, 'LEVEL_4')).toEqual([5, 10, 15]);
    expect(dueDays(policy, 'LEVEL_5')).toEqual([8, 16]);
    expect(dueDays(policy, 'LEVEL_6')).toEqual([13]);
  });

  it('should never propose a stabilized card', () => {
    expect(dueDays(policy, 'STABILIZED')).toEqual([]);
  });
});
