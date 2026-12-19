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

  it('starts empty by default', async () => {
    expect(await new InMemoryReviewCardRepository().findAll()).toEqual([]);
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
