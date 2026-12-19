import { describe, it, expect, beforeEach } from 'vitest';
import { Metric } from '../../../src/domain/value-objects/Metric';
import { registerDefaultMetrics } from '../../../src/domain/value-objects/registerDefaultMetrics';
import { DomainError } from '../../../src/domain/errors/DomainError';
import { InMemoryReviewCardRepository } from '../../../src/infrastructure/persistence/in-memory/InMemoryReviewCardRepository';
import { CreateCardUseCase } from '../../../src/application/use-cases/CreateCardUseCase';
import { GetCardsUseCase } from '../../../src/application/use-cases/GetCardsUseCase';

describe('Card Use Cases', () => {
  let repository: InMemoryReviewCardRepository;
  let createCardUseCase: CreateCardUseCase;
  let getCardsUseCase: GetCardsUseCase;

  beforeEach(() => {
    Metric.clearRegistry();
    registerDefaultMetrics();
    repository = new InMemoryReviewCardRepository();
    createCardUseCase = new CreateCardUseCase(repository, { getCurrentUserId: () => 'user-42' });
    getCardsUseCase = new GetCardsUseCase(repository);
  });

  it('should create a card placed at LEVEL_1 and save it', async () => {
    const card = await createCardUseCase.execute({
      module: 'src/order/OrderService.ts',
      metric: 'CYCLOMATIC_COMPLEXITY',
      threshold: 10,
      tags: ['back', 'domain'],
    });

    expect(card.module).toBe('src/order/OrderService.ts');
    expect(card.metric.code).toBe('CYCLOMATIC_COMPLEXITY');
    expect(card.threshold.value).toBe(10);
    expect(card.level.code).toBe('LEVEL_1');
    expect(card.tags).toEqual(['back', 'domain']);

    const stored = await repository.findAll();
    expect(stored).toHaveLength(1);
  });

  it('should give the card to the current user, never to a client-chosen owner', async () => {
    const card = await createCardUseCase.execute({
      module: 'src/order/OrderService.ts',
      metric: 'TEST_COVERAGE',
      threshold: 80,
    });

    expect(card.ownerId).toBe('user-42');
  });

  it('should reject empty module, unknown metric or threshold <= 0', async () => {
    await expect(
      createCardUseCase.execute({
        module: '   ',
        metric: 'TEST_COVERAGE',
        threshold: 80,
      }),
    ).rejects.toThrow(DomainError);

    await expect(
      createCardUseCase.execute({
        module: 'src/App.ts',
        metric: 'UNKNOWN_METRIC',
        threshold: 10,
      }),
    ).rejects.toThrow(DomainError);

    await expect(
      createCardUseCase.execute({
        module: 'src/App.ts',
        metric: 'TEST_COVERAGE',
        threshold: 0,
      }),
    ).rejects.toThrow(DomainError);
  });

  it('should return all cards when no tags filter is provided', async () => {
    await createCardUseCase.execute({
      module: 'src/A.ts',
      metric: 'TEST_COVERAGE',
      threshold: 80,
      tags: ['front'],
    });
    await createCardUseCase.execute({
      module: 'src/B.ts',
      metric: 'FUNCTION_LENGTH',
      threshold: 30,
      tags: ['back'],
    });

    const all = await getCardsUseCase.execute();
    expect(all).toHaveLength(2);
  });
});
