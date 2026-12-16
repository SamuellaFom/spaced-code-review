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
}

export class ReviewSession {
  private constructor(private readonly state: ReviewSessionState) { }

  public static start(input: StartSessionInput): ReviewSession {
    const proposedCardIds = input.cards
      .filter((card) => !card.level.isStabilized)
      .filter((card) => input.policy.isDue(card, input.date))
      .map((card) => card.id);

    const state: ReviewSessionState = {
      date: input.date,
      proposedCardIds,
      reviewedCardIds: []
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
}