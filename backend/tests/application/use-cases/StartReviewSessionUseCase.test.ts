import { beforeEach, describe, expect, it } from 'vitest';
import { StartReviewSessionUseCase } from '../../../src/application/use-cases/StartReviewSessionUseCase.ts';
import { ReviewCard } from '../../../src/domain/entities/ReviewCard';
import {
  DomainError,
  ReviewSessionAlreadyStartedError,
} from '../../../src/domain/errors/DomainError';
import { FixedCalendarSchedulingPolicy } from '../../../src/domain/services/FixedCalendarSchedulingPolicy';
import { CalendarDate } from '../../../src/domain/value-objects/CalendarDate';
import { Level, LevelCode } from '../../../src/domain/value-objects/Level';
import { Metric } from '../../../src/domain/value-objects/Metric';
import { registerDefaultMetrics } from '../../../src/domain/value-objects/registerDefaultMetrics';
import { Threshold } from '../../../src/domain/value-objects/Threshold';
import { InMemoryReviewCardRepository } from '../../../src/infrastructure/persistence/in-memory/InMemoryReviewCardRepository';
import { InMemoryReviewSessionRepository } from '../../../src/infrastructure/persistence/in-memory/InMemoryReviewSessionRepository';
import { FixedClock } from '../../doubles/FixedClock';

const FIRST_DAY = CalendarDate.parse('2026-12-21');

function cardAt(id: string, level: LevelCode): ReviewCard {
  return ReviewCard.restore({
    id,
    ownerId: 'user-1',
    module: `src/${id}.ts`,
    metric: Metric.fromCode('TEST_COVERAGE'),
    threshold: Threshold.create(80),
    tags: [],
    level: Level.fromCode(level),
    lastReviewDate: null,
  });
}

describe('StartReviewSessionUseCase', () => {
  let cards: InMemoryReviewCardRepository;
  let sessions: InMemoryReviewSessionRepository;
  let useCase: StartReviewSessionUseCase;

  beforeEach(async () => {
    Metric.clearRegistry();
    registerDefaultMetrics();
    cards = new InMemoryReviewCardRepository();
    sessions = new InMemoryReviewSessionRepository();
    useCase = new StartReviewSessionUseCase(
      cards,
      sessions,
      new FixedClock(FIRST_DAY),
      new FixedCalendarSchedulingPolicy(FIRST_DAY),
    );
    await cards.save(cardAt('daily', 'LEVEL_1'));
    await cards.save(cardAt('every-two-days', 'LEVEL_2'));
  });

  it('should propose the cards due today and save the session', async () => {
    const { session, cards: proposed } = await useCase.execute();

    expect(session.date.equals(FIRST_DAY)).toBe(true);
    expect(proposed.map((card) => card.id)).toEqual(['daily']);
    expect(await sessions.findByDate(FIRST_DAY)).not.toBeNull();
  });

  it('should use the date of the request instead of the clock', async () => {
    const { session, cards: proposed } = await useCase.execute({ date: '2026-12-22' });

    expect(session.date.toString()).toBe('2026-12-22');
    expect(proposed.map((card) => card.id)).toEqual(['daily', 'every-two-days']);
  });

  it('should refuse a second session on the same day', async () => {
    await useCase.execute();

    await expect(useCase.execute()).rejects.toThrow(ReviewSessionAlreadyStartedError);
  });

  it('should propose again the cards not reviewed during the previous session', async () => {
    await useCase.execute({ date: '2026-12-22' });

    const { cards: proposed } = await useCase.execute({ date: '2026-12-23' });

    expect(proposed.map((card) => card.id)).toEqual(['daily', 'every-two-days']);
  });

  it('should reject a date that is not in the YYYY-MM-DD format', async () => {
    await expect(useCase.execute({ date: '21/12/2026' })).rejects.toThrow(DomainError);
  });
});
