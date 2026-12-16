import { ReviewCard } from '../../../domain/entities/ReviewCard';
import { ReviewCardRepository } from '../../../domain/ports/ReviewCardRepository';
import { Metric } from '../../../domain/value-objects/Metric';
import { Threshold } from '../../../domain/value-objects/Threshold';
import { registerDefaultMetrics } from '../../../domain/value-objects/registerDefaultMetrics';

export class InMemoryReviewCardRepository implements ReviewCardRepository {
  private readonly cards = new Map<string, ReviewCard>();

  public constructor(initialCards: readonly ReviewCard[] = createDemoCards()) {
    initialCards.forEach((card) => this.cards.set(card.id, card));
  }

  public async save(card: ReviewCard): Promise<void> {
    this.cards.set(card.id, card);
  }

  public async findById(id: string): Promise<ReviewCard | null> {
    return this.cards.get(id) ?? null;
  }

  public async findAll(): Promise<ReviewCard[]> {
    return [...this.cards.values()];
  }
}

function createDemoCards(): ReviewCard[] {
  registerDefaultMetrics();

  return [
    createDemoCard('card-test-coverage', 'src/domain/orders/OrderService.ts', 'TEST_COVERAGE', 80, ['back', 'domain']),
    createDemoCard('card-complexity', 'src/infrastructure/http/server.ts', 'CYCLOMATIC_COMPLEXITY', 10, ['back', 'api']),
    createDemoCard('card-function-length', 'src/application/use-cases/CreateCard.ts', 'FUNCTION_LENGTH', 30, ['back', 'application']),
  ];
}

function createDemoCard(
  id: string,
  module: string,
  metricCode: string,
  threshold: number,
  tags: string[],
): ReviewCard {
  return ReviewCard.create({
    id,
    ownerId: 'demo-user',
    module,
    metric: Metric.fromCode(metricCode),
    threshold: Threshold.create(threshold),
    tags,
  });
}
