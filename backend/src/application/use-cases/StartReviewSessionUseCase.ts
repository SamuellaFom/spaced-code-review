import { ReviewCard } from '../../domain/entities/ReviewCard';
import { ReviewSession } from '../../domain/entities/ReviewSession';
import { ReviewSessionAlreadyStartedError } from '../../domain/errors/DomainError';
import { ClockPort } from '../../domain/ports/ClockPort';
import { ReviewCardRepository } from '../../domain/ports/ReviewCardRepository';
import { ReviewSessionRepository } from '../../domain/ports/ReviewSessionRepository';
import { ReviewSchedulingPolicy } from '../../domain/services/ReviewSchedulingPolicy';
import { CalendarDate } from '../../domain/value-objects/CalendarDate';

export interface StartReviewSessionInput {
  readonly date?: string;
}

export interface StartedReviewSession {
  readonly session: ReviewSession;
  readonly cards: readonly ReviewCard[];
}

export class StartReviewSessionUseCase {
  constructor(
    private readonly cardRepository: ReviewCardRepository,
    private readonly sessionRepository: ReviewSessionRepository,
    private readonly clock: ClockPort,
    private readonly policy: ReviewSchedulingPolicy,
  ) {}

  public async execute(input: StartReviewSessionInput = {}): Promise<StartedReviewSession> {
    const date = input.date === undefined ? this.clock.today() : CalendarDate.parse(input.date);
    await this.ensureNoSessionOn(date);

    const allCards = await this.cardRepository.findAll();
    const previousSession = await this.sessionRepository.findLatest();
    const session = ReviewSession.start({
      date,
      cards: allCards,
      policy: this.policy,
      previousSession: previousSession ?? undefined,
    });

    await this.sessionRepository.save(session);

    const proposedCards = allCards.filter((card) => session.proposedCardIds.includes(card.id));
    return { session, cards: proposedCards };
  }

  private async ensureNoSessionOn(date: CalendarDate): Promise<void> {
    const existing = await this.sessionRepository.findByDate(date);
    if (existing) {
      throw new ReviewSessionAlreadyStartedError(date.toString());
    }
  }
}
