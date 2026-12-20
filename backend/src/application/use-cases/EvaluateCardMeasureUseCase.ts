import { ReviewCardNotFoundError } from '../../domain/errors/DomainError';
import { ReviewCardRepository } from '../../domain/ports/ReviewCardRepository';
import { Evaluation } from '../../domain/value-objects/Evaluation';

/** Simulates the evaluation of a measure against a card's threshold, without changing the card. */
export class EvaluateCardMeasureUseCase {
  constructor(private readonly cardRepository: ReviewCardRepository) {}

  public async execute(cardId: string, measuredValue: number): Promise<Evaluation> {
    const card = await this.cardRepository.findById(cardId);
    if (!card) {
      throw new ReviewCardNotFoundError(cardId);
    }

    return card.evaluate(measuredValue);
  }
}
