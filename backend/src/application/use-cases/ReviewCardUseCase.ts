import { ReviewResult } from '../../domain/entities/ReviewCard';
import {
  ReviewCardNotFoundError,
  ReviewCardNotInSessionError,
} from '../../domain/errors/DomainError';
import { ClockPort } from '../../domain/ports/ClockPort';
import { ReviewCardRepository } from '../../domain/ports/ReviewCardRepository';
import { ReviewSessionRepository } from '../../domain/ports/ReviewSessionRepository';

export interface ReviewCardInput {
  readonly cardId: string;
  readonly measuredValue: number;
  readonly forceConformity?: boolean;
}

/** Records the review of a card proposed by today's session and updates its level. */
export class ReviewCardUseCase {
  constructor(
    private readonly cardRepository: ReviewCardRepository,
    private readonly sessionRepository: ReviewSessionRepository,
    private readonly clock: ClockPort,
  ) {}

  public async execute({
    cardId,
    measuredValue,
    forceConformity,
  }: ReviewCardInput): Promise<ReviewResult> {
    const card = await this.cardRepository.findById(cardId);
    if (!card) {
      throw new ReviewCardNotFoundError(cardId);
    }

    const today = this.clock.today();
    const session = await this.sessionRepository.findByDate(today);
    if (!session) {
      throw new ReviewCardNotInSessionError(cardId);
    }

    // Both steps can reject the review: nothing is saved until they have succeeded.
    const updatedSession = session.recordReview(cardId);
    const result = card.review({ measuredValue, forceConformity, reviewDate: today.toString() });

    await this.cardRepository.save(result.card);
    await this.sessionRepository.save(updatedSession);
    return result;
  }
}
