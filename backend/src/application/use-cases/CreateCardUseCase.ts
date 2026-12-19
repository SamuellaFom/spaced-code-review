import { ReviewCard } from "../../domain/entities/ReviewCard";
import { Metric } from "../../domain/value-objects/Metric";
import { Threshold } from "../../domain/value-objects/Threshold";

export interface CreateCardInput {
  id: string,
  ownerId: string,
  modulePath: string;
  metric: string;
  thresholdValue: number;
  tags?: string[]
}

export class CreateCardUseCase {
  constructor(private readonly cardRepository: ReviewCardRepository) {}

  public async execute(input: CreateCardInput): Promise<ReviewCard >{

    const metric = Metric.fromCode(input.metric);
    const threshold = Threshold.create(input.thresholdValue);

    const card = ReviewCard.create({
      id: input.id,
      ownerId: input.ownerId,
      module: input.modulePath,
      metric,
      threshold,
      tags: input.tags
    })

    await this.cardRepository.save(card)

    return card;
  }

}
