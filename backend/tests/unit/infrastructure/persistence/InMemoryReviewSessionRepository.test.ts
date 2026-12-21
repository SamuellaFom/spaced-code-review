import { describe, expect, it } from 'vitest';
import { ReviewSession } from '../../../../src/domain/entities/ReviewSession';
import { CalendarDate } from '../../../../src/domain/value-objects/CalendarDate';
import { InMemoryReviewSessionRepository } from '../../../../src/infrastructure/persistence/in-memory/InMemoryReviewSessionRepository';

describe('InMemoryReviewSessionRepository', () => {
  it('finds sessions by date and returns the latest one', async () => {
    const repository = new InMemoryReviewSessionRepository();
    const first = ReviewSession.restore({
      date: CalendarDate.parse('2026-12-15'),
      proposedCardIds: [],
      reviewedCardIds: [],
    });
    const latest = ReviewSession.restore({
      date: CalendarDate.parse('2026-12-16'),
      proposedCardIds: [],
      reviewedCardIds: [],
    });
    await repository.save(latest);
    await repository.save(first);

    expect(await repository.findByDate(CalendarDate.parse('2026-12-15'))).toBe(first);
    expect(await repository.findByDate(CalendarDate.parse('2026-12-14'))).toBeNull();
    expect(await repository.findLatest()).toBe(latest);
  });
});
