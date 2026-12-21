import { beforeEach, describe, expect, it } from 'vitest';
import { ReviewCard } from '../../../src/domain/entities/ReviewCard';
import { LastReviewSchedulingPolicy } from '../../../src/domain/services/LastReviewSchedulingPolicy';
import { CalendarDate } from '../../../src/domain/value-objects/CalendarDate';
import { Level } from '../../../src/domain/value-objects/Level';
import { Metric } from '../../../src/domain/value-objects/Metric';
import { registerDefaultMetrics } from '../../../src/domain/value-objects/registerDefaultMetrics';
import { Threshold } from '../../../src/domain/value-objects/Threshold';

const FIRST_DAY = CalendarDate.parse('2026-12-01');
const CONFORM_COVERAGE = 90;

function day(dayNumber: number): CalendarDate {
  return FIRST_DAY.plusDays(dayNumber - 1);
}

function cardAt(levelCode: string, lastReviewDate: string | null): ReviewCard {
  return ReviewCard.restore({
    id: 'card-1',
    ownerId: 'user-1',
    module: 'src/order/OrderService.ts',
    metric: Metric.fromCode('TEST_COVERAGE'),
    threshold: Threshold.create(80),
    tags: [],
    level: Level.fromCode(levelCode),
    lastReviewDate,
  });
}

describe('LastReviewSchedulingPolicy', () => {
  const policy = new LastReviewSchedulingPolicy();

  beforeEach(() => {
    Metric.clearRegistry();
    registerDefaultMetrics();
  });

  it('should propose a card that was never reviewed', () => {
    expect(policy.isDue(cardAt('LEVEL_1', null), day(1))).toBe(true);
  });

  it('should wait for the delay of the level since the last review', () => {
    const card = cardAt('LEVEL_3', day(10).toString());

    expect(policy.isDue(card, day(12))).toBe(false);
    expect(policy.isDue(card, day(13))).toBe(true);
    expect(policy.isDue(card, day(20))).toBe(true);
  });

  it('should never propose a stabilized card', () => {
    expect(policy.isDue(cardAt('STABILIZED', day(1).toString()), day(100))).toBe(false);
  });

  it('should review a card that is always conform after 2, 3, 5, 8 then 13 days', () => {
    let card = cardAt('LEVEL_1', null);
    const reviewDays: number[] = [];

    for (let dayNumber = 1; dayNumber <= 40; dayNumber++) {
      if (policy.isDue(card, day(dayNumber))) {
        card = card.review({
          measuredValue: CONFORM_COVERAGE,
          reviewDate: day(dayNumber).toString(),
        }).card;
        reviewDays.push(dayNumber);
      }
    }

    const gaps = reviewDays.slice(1).map((reviewDay, index) => reviewDay - reviewDays[index]);
    expect(gaps).toEqual([2, 3, 5, 8, 13]);
    expect(card.level.isStabilized).toBe(true);
  });
});
