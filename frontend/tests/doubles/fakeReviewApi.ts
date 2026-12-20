import { vi } from 'vitest';
import type { ReviewApiPort } from '../../src/application/ports/ReviewApiPort';
import type { Card, Evaluation, ReviewOutcome } from '../../src/domain/models';

export const COVERAGE_CARD: Card = {
  id: 'card-1',
  module: 'src/domain/orders/OrderService.ts',
  metric: 'TEST_COVERAGE',
  threshold: 80,
  tags: ['back'],
  level: 'LEVEL_1',
  lastReviewDate: null,
};

export const MINOR_EVALUATION: Evaluation = {
  measuredValue: 70,
  threshold: 80,
  comparison: 'AT_LEAST',
  deviationRate: 0.125,
  conformity: 'MINOR_DEVIATION',
};

export const WAIVED_OUTCOME: ReviewOutcome = {
  card: { ...COVERAGE_CARD, level: 'LEVEL_2', lastReviewDate: '2026-12-21' },
  evaluation: MINOR_EVALUATION,
  previousLevel: 'LEVEL_1',
  waived: true,
};

/** A ReviewApiPort whose every method is a spy; each test sets only what it needs. */
export function createFakeReviewApi(overrides: Partial<ReviewApiPort> = {}): ReviewApiPort {
  return {
    getMetrics: vi.fn().mockResolvedValue([]),
    getCards: vi.fn().mockResolvedValue([]),
    createCard: vi.fn(),
    startReviewSession: vi.fn().mockResolvedValue({ date: '2026-12-21', cards: [] }),
    evaluateMeasure: vi.fn().mockResolvedValue(MINOR_EVALUATION),
    reviewCard: vi.fn().mockResolvedValue(WAIVED_OUTCOME),
    ...overrides,
  };
}
