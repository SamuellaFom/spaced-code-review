import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EvaluateCardMeasureUseCase } from '../../../src/application/use-cases/EvaluateCardMeasureUseCase';
import { ReviewCard } from '../../../src/domain/entities/ReviewCard';
import { DomainError, ReviewCardNotFoundError } from '../../../src/domain/errors/DomainError';
import { Metric } from '../../../src/domain/value-objects/Metric';
import { registerDefaultMetrics } from '../../../src/domain/value-objects/registerDefaultMetrics';
import { Threshold } from '../../../src/domain/value-objects/Threshold';
import { InMemoryReviewCardRepository } from '../../../src/infrastructure/persistence/in-memory/InMemoryReviewCardRepository';

describe('EvaluateCardMeasureUseCase', () => {
  let card: ReviewCard;
  let repository: InMemoryReviewCardRepository;
  let useCase: EvaluateCardMeasureUseCase;

  beforeEach(() => {
    Metric.clearRegistry();
    registerDefaultMetrics();
    card = ReviewCard.create({
      id: 'card-1',
      ownerId: 'user-1',
      module: 'src/order/OrderService.ts',
      metric: Metric.fromCode('CYCLOMATIC_COMPLEXITY'),
      threshold: Threshold.create(10),
    });
    repository = new InMemoryReviewCardRepository([card]);
    useCase = new EvaluateCardMeasureUseCase(repository);
  });

  it('returns a conform evaluation when the measure respects the threshold', async () => {
    const evaluation = await useCase.execute('card-1', 8);

    expect(evaluation.conformity).toBe('CONFORM');
    expect(evaluation.deviationRate).toBe(0);
    expect(evaluation.measuredValue).toBe(8);
    expect(evaluation.threshold.value).toBe(10);
    expect(evaluation.comparison).toBe('AT_MOST');
  });

  it('returns the deviation as a fraction when the measure misses the threshold', async () => {
    const evaluation = await useCase.execute('card-1', 12);

    expect(evaluation.conformity).toBe('MINOR_DEVIATION');
    expect(evaluation.deviationRate).toBeCloseTo(0.2);
  });

  it('does not change nor save the card', async () => {
    const save = vi.spyOn(repository, 'save');

    await useCase.execute('card-1', 30);

    expect(save).not.toHaveBeenCalled();
    const stored = await repository.findById('card-1');
    expect(stored?.level.code).toBe('LEVEL_1');
    expect(stored?.lastReviewDate).toBeNull();
  });

  it('accepts a measure of zero', async () => {
    const evaluation = await useCase.execute('card-1', 0);

    expect(evaluation.measuredValue).toBe(0);
    expect(evaluation.conformity).toBe('CONFORM');
  });

  it('rejects an unknown card with ReviewCardNotFoundError', async () => {
    await expect(useCase.execute('missing', 8)).rejects.toThrow(ReviewCardNotFoundError);
  });

  it('rejects a negative measure with a DomainError', async () => {
    const result = useCase.execute('card-1', -1);

    await expect(result).rejects.toThrow(DomainError);
    await expect(result).rejects.not.toThrow(ReviewCardNotFoundError);
  });
});
