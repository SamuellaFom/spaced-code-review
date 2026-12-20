import { beforeEach, describe, expect, it } from 'vitest';
import { ReviewCardUseCase } from '../../../src/application/use-cases/ReviewCardUseCase';
import { ReviewCard } from '../../../src/domain/entities/ReviewCard';
import { ReviewSession } from '../../../src/domain/entities/ReviewSession';
import {
  DomainError,
  NoReviewSessionStartedError,
  ReviewCardNotFoundError,
} from '../../../src/domain/errors/DomainError';
import { CalendarDate } from '../../../src/domain/value-objects/CalendarDate';
import { Level } from '../../../src/domain/value-objects/Level';
import { Metric } from '../../../src/domain/value-objects/Metric';
import { registerDefaultMetrics } from '../../../src/domain/value-objects/registerDefaultMetrics';
import { Threshold } from '../../../src/domain/value-objects/Threshold';
import { InMemoryReviewCardRepository } from '../../../src/infrastructure/persistence/in-memory/InMemoryReviewCardRepository';
import { InMemoryReviewSessionRepository } from '../../../src/infrastructure/persistence/in-memory/InMemoryReviewSessionRepository';

const FIRST_DAY = CalendarDate.parse('2026-12-21');
const NEXT_DAY = CalendarDate.parse('2026-12-22');

function levelThreeCard(id: string): ReviewCard {
  return ReviewCard.restore({
    id,
    ownerId: 'user-1',
    module: `src/${id}.ts`,
    metric: Metric.fromCode('CYCLOMATIC_COMPLEXITY'),
    threshold: Threshold.create(10),
    tags: [],
    level: Level.fromCode('LEVEL_3'),
    lastReviewDate: null,
  });
}

function sessionOn(date: CalendarDate): ReviewSession {
  return ReviewSession.start({
    date,
    cards: [levelThreeCard('proposed'), levelThreeCard('not-proposed')],
    policy: { isDue: (card) => card.id === 'proposed' },
  });
}

describe('ReviewCardUseCase', () => {
  let cards: InMemoryReviewCardRepository;
  let sessions: InMemoryReviewSessionRepository;
  let useCase: ReviewCardUseCase;

  beforeEach(async () => {
    Metric.clearRegistry();
    registerDefaultMetrics();
    cards = new InMemoryReviewCardRepository([
      levelThreeCard('proposed'),
      levelThreeCard('not-proposed'),
    ]);
    sessions = new InMemoryReviewSessionRepository();
    await sessions.save(sessionOn(FIRST_DAY));
    useCase = new ReviewCardUseCase(cards, sessions);
  });

  async function expectNothingSaved(cardId: string): Promise<void> {
    const card = await cards.findById(cardId);
    expect(card?.level.code).toBe('LEVEL_3');
    expect(card?.lastReviewDate).toBeNull();
    expect((await sessions.findByDate(FIRST_DAY))?.reviewedCardIds ?? []).toEqual([]);
  }

  it.each([
    ['promotes a conform card', 10, 'LEVEL_4'],
    ['accepts a measure of zero', 0, 'LEVEL_4'],
    ['moves a minor deviation one level back', 12, 'LEVEL_2'],
    ['sends a major deviation back to level 1', 30, 'LEVEL_1'],
  ])('%s', async (_case, measuredValue, expectedLevel) => {
    const result = await useCase.execute({ cardId: 'proposed', measuredValue });

    expect(result.previousLevel.code).toBe('LEVEL_3');
    expect(result.card.level.code).toBe(expectedLevel);
    expect(result.waived).toBe(false);
  });

  it('promotes a deviating card when conformity is forced', async () => {
    const result = await useCase.execute({
      cardId: 'proposed',
      measuredValue: 30,
      forceConformity: true,
    });

    expect(result.card.level.code).toBe('LEVEL_4');
    expect(result.waived).toBe(true);
    expect(result.evaluation.conformity).toBe('MAJOR_DEVIATION');
  });

  it('saves the new level, the review date and the reviewed card of the session', async () => {
    await useCase.execute({ cardId: 'proposed', measuredValue: 8 });

    const card = await cards.findById('proposed');
    expect(card?.level.code).toBe('LEVEL_4');
    expect(card?.lastReviewDate).toBe('2026-12-21');
    expect((await sessions.findByDate(FIRST_DAY))?.reviewedCardIds).toEqual(['proposed']);
  });

  it('rejects an unknown card, even when no session is started', async () => {
    const withoutSession = new ReviewCardUseCase(cards, new InMemoryReviewSessionRepository());

    await expect(
      withoutSession.execute({ cardId: 'missing', measuredValue: 8 }),
    ).rejects.toBeInstanceOf(ReviewCardNotFoundError);
  });

  it('rejects the review when no session was ever started', async () => {
    const withoutSession = new ReviewCardUseCase(cards, new InMemoryReviewSessionRepository());

    await expect(
      withoutSession.execute({ cardId: 'proposed', measuredValue: 8 }),
    ).rejects.toBeInstanceOf(NoReviewSessionStartedError);
    await expectNothingSaved('proposed');
  });

  it('records the review in the latest session and dates it from that session', async () => {
    await sessions.save(sessionOn(NEXT_DAY));

    const result = await useCase.execute({ cardId: 'proposed', measuredValue: 8 });

    expect(result.card.lastReviewDate).toBe('2026-12-22');
    expect((await sessions.findByDate(NEXT_DAY))?.reviewedCardIds).toEqual(['proposed']);
    expect((await sessions.findByDate(FIRST_DAY))?.reviewedCardIds).toEqual([]);
  });

  it('rejects a card that the session does not propose', async () => {
    await expect(
      useCase.execute({ cardId: 'not-proposed', measuredValue: 8 }),
    ).rejects.toBeInstanceOf(DomainError);
    await expectNothingSaved('not-proposed');
  });

  it('rejects a second review in the same session and keeps the first result', async () => {
    await useCase.execute({ cardId: 'proposed', measuredValue: 8 });

    await expect(useCase.execute({ cardId: 'proposed', measuredValue: 30 })).rejects.toBeInstanceOf(
      DomainError,
    );
    expect((await cards.findById('proposed'))?.level.code).toBe('LEVEL_4');
  });

  it('saves nothing when the measure is negative, so the card can still be reviewed', async () => {
    await expect(useCase.execute({ cardId: 'proposed', measuredValue: -1 })).rejects.toBeInstanceOf(
      DomainError,
    );
    await expectNothingSaved('proposed');
  });
});
