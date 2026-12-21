import { DomainError } from '../errors/DomainError';
import { ReviewSchedulingPolicy } from '../services/ReviewSchedulingPolicy';
import { CalendarDate } from '../value-objects/CalendarDate';
import { ReviewCard } from './ReviewCard';

export interface ReviewSessionState {
  readonly date: CalendarDate;
  readonly proposedCardIds: readonly string[];
  readonly reviewedCardIds: readonly string[];
}

export interface StartSessionInput {
  readonly date: CalendarDate;
  readonly cards: readonly ReviewCard[];
  readonly policy: ReviewSchedulingPolicy;
  readonly previousSession?: ReviewSession;
}

export class ReviewSession {
  private constructor(private readonly state: ReviewSessionState) {}

  public static start(input: StartSessionInput): ReviewSession {
    ReviewSession.ensureAfterPreviousSession(input.date, input.previousSession);
    const carriedOverIds = input.previousSession?.pendingCardIds ?? [];

    const proposedCardIds = input.cards
      .filter((card) => !card.level.isStabilized)
      .filter((card) => carriedOverIds.includes(card.id) || input.policy.isDue(card, input.date))
      .map((card) => card.id);

    const state: ReviewSessionState = {
      date: input.date,
      proposedCardIds,
      reviewedCardIds: [],
    };
    return new ReviewSession(state);
  }

  public static restore(state: ReviewSessionState): ReviewSession {
    return new ReviewSession(state);
  }

  public get date(): CalendarDate {
    return this.state.date;
  }

  public get proposedCardIds(): readonly string[] {
    return this.state.proposedCardIds;
  }

  public get reviewedCardIds(): readonly string[] {
    return this.state.reviewedCardIds;
  }

  public get pendingCardIds(): readonly string[] {
    return this.state.proposedCardIds.filter((id) => !this.state.reviewedCardIds.includes(id));
  }

  public recordReview(cardId: string): ReviewSession {
    if (!this.state.proposedCardIds.includes(cardId)) {
      throw new DomainError("Cette fiche n'est pas proposée dans la session du jour.");
    }
    if (this.state.reviewedCardIds.includes(cardId)) {
      throw new DomainError('Cette fiche a déjà été revue dans cette session.');
    }
    return new ReviewSession({
      ...this.state,
      reviewedCardIds: [...this.state.reviewedCardIds, cardId],
    });
  }

  private static ensureAfterPreviousSession(date: CalendarDate, previous?: ReviewSession): void {
    if (previous && !previous.date.isBefore(date)) {
      throw new DomainError(
        `La session du ${date.toString()} doit être postérieure à la dernière session (${previous.date.toString()}).`,
      );
    }
  }
}
