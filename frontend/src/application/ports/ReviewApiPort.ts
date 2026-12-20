import type {
  Card,
  Evaluation,
  Measure,
  Metric,
  NewCard,
  Review,
  ReviewOutcome,
  ReviewSession,
  ReviewSessionRequest,
} from '../../domain/models';

/**
 * What the front needs from the back end. The UI and the use cases only know this port;
 * the HTTP client is one adapter of it, a fake is another one in the tests.
 * Errors are rejected as ApiError, carrying the `{ message }` sent by the server.
 */
export interface ReviewApiPort {
  getMetrics(): Promise<Metric[]>;
  /** Without tags: every card. With tags: the cards having at least one of them. */
  getCards(tags?: string[]): Promise<Card[]>;
  createCard(card: NewCard): Promise<Card>;
  startReviewSession(request?: ReviewSessionRequest): Promise<ReviewSession>;
  evaluateMeasure(cardId: string, measure: Measure): Promise<Evaluation>;
  reviewCard(cardId: string, review: Review): Promise<ReviewOutcome>;
}
