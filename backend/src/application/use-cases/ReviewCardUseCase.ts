import { ReviewResult } from '../../domain/entities/ReviewCard';
import {
  NoReviewSessionStartedError,
  ReviewCardNotFoundError,
} from '../../domain/errors/DomainError';
import { ReviewCardRepository } from '../../domain/ports/ReviewCardRepository';
import { ReviewSessionRepository } from '../../domain/ports/ReviewSessionRepository';

export interface ReviewCardInput {
  readonly cardId: string;
  readonly measuredValue: number;
  readonly forceConformity?: boolean;
}

/**
 * Records the review of a card proposed by the latest session and updates its level.
 * The review is dated from its session, whose date may have been chosen by the client.
 */
export class ReviewCardUseCase {
  constructor(
    private readonly cardRepository: ReviewCardRepository,
    private readonly sessionRepository: ReviewSessionRepository,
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

    const session = await this.sessionRepository.findLatest();
    if (!session) {
      throw new NoReviewSessionStartedError();
    }

    // Both steps can reject the review: nothing is saved until they have succeeded.
    const updatedSession = session.recordReview(cardId);
    const result = card.review({
      measuredValue,
      forceConformity,
      reviewDate: session.date.toString(),
    });

    await this.cardRepository.save(result.card);
    await this.sessionRepository.save(updatedSession);
    return result;
  }
}
