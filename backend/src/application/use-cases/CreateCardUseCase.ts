import { randomUUID } from 'node:crypto';
import { ReviewCard } from '../../domain/entities/ReviewCard';
import { CurrentUserPort } from '../../domain/ports/CurrentUserPort';
import { ReviewCardRepository } from '../../domain/ports/ReviewCardRepository';
import { Metric } from '../../domain/value-objects/Metric';
import { Threshold } from '../../domain/value-objects/Threshold';

export interface CreateCardInput {
  module: string;
  metric: string;
  threshold: number;
  tags?: string[];
}

export class CreateCardUseCase {
  constructor(
    private readonly cardRepository: ReviewCardRepository,
    private readonly currentUser: CurrentUserPort,
  ) {}

  public async execute(input: CreateCardInput): Promise<ReviewCard> {
    const metric = Metric.fromCode(input.metric);
    const threshold = Threshold.create(input.threshold);

    const card = ReviewCard.create({
      id: randomUUID(),
      ownerId: this.currentUser.getCurrentUserId(),
      module: input.module,
      metric,
      threshold,
      tags: input.tags,
    });

    await this.cardRepository.save(card);

    return card;
  }
}
