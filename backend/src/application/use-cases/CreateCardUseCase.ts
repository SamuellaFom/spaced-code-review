import { randomUUID } from 'node:crypto';
import { ReviewCard } from '../../domain/entities/ReviewCard';
import { ReviewCardRepository } from '../../domain/ports/ReviewCardRepository';
import { Metric } from '../../domain/value-objects/Metric';
import { Threshold } from '../../domain/value-objects/Threshold';

export interface CreateCardInput {
  module: string;
  metric: string;
  threshold: number;
  ownerId?: string;
  tags?: string[];
}

export class CreateCardUseCase {
  constructor(private readonly cardRepository: ReviewCardRepository) {}

  public async execute(input: CreateCardInput): Promise<ReviewCard> {
    const metric = Metric.fromCode(input.metric);
    const threshold = Threshold.create(input.threshold);

    //"TODO: fixer le default-user"
    const card = ReviewCard.create({
      id: randomUUID(),
      ownerId: input.ownerId ?? 'default-user',
      module: input.module,
      metric,
      threshold,
      tags: input.tags,
    });

    await this.cardRepository.save(card);

    return card;
  }
}
