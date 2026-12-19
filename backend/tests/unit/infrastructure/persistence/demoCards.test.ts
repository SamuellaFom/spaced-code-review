import { beforeEach, describe, expect, it } from 'vitest';
import { DomainError } from '../../../../src/domain/errors/DomainError';
import { Metric } from '../../../../src/domain/value-objects/Metric';
import { registerDefaultMetrics } from '../../../../src/domain/value-objects/registerDefaultMetrics';
import {
  createDemoCards,
  DEMO_CARD_IDS,
} from '../../../../src/infrastructure/persistence/in-memory/demoCards';
import { InMemoryReviewCardRepository } from '../../../../src/infrastructure/persistence/in-memory/InMemoryReviewCardRepository';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe('createDemoCards', () => {
  beforeEach(() => Metric.clearRegistry());

  it('uses UUIDs as ids, as required by the Swagger contract', () => {
    registerDefaultMetrics();

    createDemoCards().forEach((card) => expect(card.id).toMatch(UUID_PATTERN));
  });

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
