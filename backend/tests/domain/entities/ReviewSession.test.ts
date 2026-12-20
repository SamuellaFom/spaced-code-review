import { describe, it, expect, beforeEach } from 'vitest';
import { ReviewSession } from '../../../src/domain/entities/ReviewSession';
import { ReviewCard } from '../../../src/domain/entities/ReviewCard';
import { ReviewSchedulingPolicy } from '../../../src/domain/services/ReviewSchedulingPolicy';
import { CalendarDate } from '../../../src/domain/value-objects/CalendarDate';
import { Level } from '../../../src/domain/value-objects/Level';
import { Metric } from '../../../src/domain/value-objects/Metric';
import { Threshold } from '../../../src/domain/value-objects/Threshold';
import { registerDefaultMetrics } from '../../../src/domain/value-objects/registerDefaultMetrics';
import { DomainError } from '../../../src/domain/errors/DomainError';

const TODAY = CalendarDate.parse('2026-12-16');
const TOMORROW = TODAY.plusDays(1);

function card(id: string, levelCode = 'LEVEL_1'): ReviewCard {
  return ReviewCard.restore({
    id,
    ownerId: 'user-1',
    module: `src/${id}.ts`,
    metric: Metric.fromCode('CYCLOMATIC_COMPLEXITY'),
    threshold: Threshold.create(10),
    tags: [],
    level: Level.fromCode(levelCode),
    lastReviewDate: null,
  });
}

function policyDueFor(...dueCardIds: string[]): ReviewSchedulingPolicy {
  return { isDue: (reviewCard) => dueCardIds.includes(reviewCard.id) };
}

describe('ReviewSession', () => {
  beforeEach(() => {
    Metric.clearRegistry();
    registerDefaultMetrics();
  });

  describe('start', () => {
    it('should propose only the cards that are due', () => {
      const session = ReviewSession.start({
        date: TODAY,
        cards: [card('a'), card('b'), card('c')],
        policy: policyDueFor('a', 'c'),
      });

      expect(session.proposedCardIds).toEqual(['a', 'c']);
      expect(session.pendingCardIds).toEqual(['a', 'c']);
      expect(session.date.toString()).toBe('2026-12-16');
    });

    it('should never propose a stabilized card', () => {
      const session = ReviewSession.start({
        date: TODAY,
        cards: [card('a', 'STABILIZED')],
        policy: policyDueFor('a'),
      });

      expect(session.proposedCardIds).toEqual([]);
    });

    it('should propose again at J+1 a card that was not reviewed at J', () => {
      const dayJ = ReviewSession.start({
        date: TODAY,
        cards: [card('a'), card('b')],
        policy: policyDueFor('a', 'b'),
      }).recordReview('a');

      const dayJPlusOne = ReviewSession.start({
        date: TOMORROW,
        cards: [card('a'), card('b')],
        policy: policyDueFor(),
        previousSession: dayJ,
      });

      expect(dayJPlusOne.proposedCardIds).toEqual(['b']);
    });

    it('should propose a card only once when it is both carried over and due', () => {
      const dayJ = ReviewSession.start({
        date: TODAY,
        cards: [card('a')],
        policy: policyDueFor('a'),
      });

      const dayJPlusOne = ReviewSession.start({
        date: TOMORROW,
        cards: [card('a')],
        policy: policyDueFor('a'),
        previousSession: dayJ,
      });

      expect(dayJPlusOne.proposedCardIds).toEqual(['a']);
    });

    it('should refuse a second session on the same date', () => {
      const dayJ = ReviewSession.start({ date: TODAY, cards: [], policy: policyDueFor() });

      expect(() =>
        ReviewSession.start({
          date: TODAY,
          cards: [],
          policy: policyDueFor(),
          previousSession: dayJ,
        }),
      ).toThrow(DomainError);
    });

    it('should explain that the date must come after the previous session', () => {
      const dayJPlusOne = ReviewSession.start({
        date: TOMORROW,
        cards: [],
        policy: policyDueFor(),
      });

      expect(() =>
        ReviewSession.start({
          date: TODAY,
          cards: [],
          policy: policyDueFor(),
          previousSession: dayJPlusOne,
        }),
      ).toThrow(`doit être postérieure à la dernière session (${TOMORROW.toString()})`);
    });
  });

  describe('recordReview', () => {
    it('should mark a proposed card as reviewed', () => {
      const session = ReviewSession.start({
        date: TODAY,
        cards: [card('a'), card('b')],
        policy: policyDueFor('a', 'b'),
      });

      const updated = session.recordReview('a');

      expect(updated.reviewedCardIds).toEqual(['a']);
      expect(updated.pendingCardIds).toEqual(['b']);
    });

    it('should never change the original session (immutability)', () => {
      const session = ReviewSession.start({
        date: TODAY,
        cards: [card('a')],
        policy: policyDueFor('a'),
      });

      session.recordReview('a');

      expect(session.pendingCardIds).toEqual(['a']);
    });

    it('should refuse a card that is not in the session', () => {
      const session = ReviewSession.start({
        date: TODAY,
        cards: [card('a'), card('b')],
        policy: policyDueFor('a'),
      });

      expect(() => session.recordReview('b')).toThrow(DomainError);
    });

    it('should refuse to review the same card twice in a session', () => {
      const session = ReviewSession.start({
        date: TODAY,
        cards: [card('a')],
        policy: policyDueFor('a'),
      }).recordReview('a');

      expect(() => session.recordReview('a')).toThrow(DomainError);
    });
  });

  it('should restore a session from its state (for the repository)', () => {
    const session = ReviewSession.restore({
      date: TODAY,
      proposedCardIds: ['a', 'b'],
      reviewedCardIds: ['a'],
    });

    expect(session.pendingCardIds).toEqual(['b']);
  });
});
