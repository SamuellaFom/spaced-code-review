import { beforeEach, describe, expect, it } from 'vitest';
import { DomainError } from '../../../../src/domain/errors/DomainError';
import { Metric } from '../../../../src/domain/value-objects/Metric';
import { registerDefaultMetrics } from '../../../../src/domain/value-objects/registerDefaultMetrics';
import {
  createDemoCards,
  DEMO_CARD_IDS,
} from '../../../../src/infrastructure/persistence/in-memory/demoCards';
import { InMemoryReviewCardRepository } from '../../../../src/infrastructure/persistence/in-memory/InMemoryReviewCardRepository';

describe('createDemoCards', () => {
  beforeEach(() => Metric.clearRegistry());

  it('provides three realistic cards once default metrics are registered', async () => {
    registerDefaultMetrics();

    const cards = await new InMemoryReviewCardRepository(createDemoCards()).findAll();

    expect(cards.map((card) => card.id)).toEqual([
      DEMO_CARD_IDS.testCoverage,
      DEMO_CARD_IDS.complexity,
      DEMO_CARD_IDS.functionLength,
    ]);
  });

  it('does not register metrics behind the caller’s back', () => {
    expect(() => createDemoCards()).toThrow(DomainError);
    expect(Metric.all()).toEqual([]);
  });
});
