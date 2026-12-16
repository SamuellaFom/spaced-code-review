import { beforeEach, describe, expect, it } from 'vitest';
import { ReviewCard } from '../../../../src/domain/entities/ReviewCard';
import { Metric } from '../../../../src/domain/value-objects/Metric';
import { Threshold } from '../../../../src/domain/value-objects/Threshold';
import { registerDefaultMetrics } from '../../../../src/domain/value-objects/registerDefaultMetrics';
import { InMemoryReviewCardRepository } from '../../../../src/infrastructure/persistence/in-memory/InMemoryReviewCardRepository';

describe('InMemoryReviewCardRepository', () => {
  beforeEach(() => {
    Metric.clearRegistry();
    registerDefaultMetrics();
  });

  it('saves, replaces, and finds cards', async () => {
    const repository = new InMemoryReviewCardRepository([]);
    const card = createCard('card-1');
    await repository.save(card);

    expect(await repository.findById('card-1')).toBe(card);
    expect(await repository.findById('missing')).toBeNull();
    expect(await repository.findAll()).toEqual([card]);
  });

  it('provides realistic cards for demos by default', async () => {
    const cards = await new InMemoryReviewCardRepository().findAll();

    expect(cards.map((card) => card.id)).toEqual([
      'card-test-coverage',
      'card-complexity',
      'card-function-length',
    ]);
  });

  it('completes a partially initialized metric registry for demo cards', async () => {
    Metric.clearRegistry();
    Metric.register({
      code: 'TEST_COVERAGE',
      label: 'Couverture de test',
      unit: '%',
      comparison: 'AT_LEAST',
    });

    const cards = await new InMemoryReviewCardRepository().findAll();

    expect(cards).toHaveLength(3);
    expect(Metric.all()).toHaveLength(5);
  });
});

function createCard(id: string): ReviewCard {
  return ReviewCard.create({
    id,
    ownerId: 'demo-user',
    module: 'src/orders.ts',
    metric: Metric.fromCode('TEST_COVERAGE'),
    threshold: Threshold.create(80),
  });
}
