import { ReviewCard } from "../../domain/entities/ReviewCard";
import { ReviewCardRepository } from "../../domain/ports/ReviewCardRepository";

export class GetCardsUseCase {

  constructor(private readonly cardRepository: ReviewCardRepository) {}

  public async execute(tags?: string[]): Promise<ReviewCard[]> {

    const cleanTags = (tags ?? [])
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    if (cleanTags.length === 0) {
      return await this.cardRepository.findAll();
    }

    return await this.cardRepository.findByTags(cleanTags);

  }
}
