import { registerDefaultMetrics } from '../../domain/value-objects/registerDefaultMetrics';
import { InMemoryReviewCardRepository } from '../persistence/in-memory/InMemoryReviewCardRepository';
import { CreateCardUseCase } from '../../application/use-cases/CreateCardUseCase';
import { EvaluateCardMeasureUseCase } from '../../application/use-cases/EvaluateCardMeasureUseCase';
import { GetCardsUseCase } from '../../application/use-cases/GetCardsUseCase';
import { ReviewCardUseCase } from '../../application/use-cases/ReviewCardUseCase';
import { StartReviewSessionUseCase } from '../../application/use-cases/StartReviewSessionUseCase';
import { ClockPort } from '../../domain/ports/ClockPort';
import { FixedCalendarSchedulingPolicy } from '../../domain/services/FixedCalendarSchedulingPolicy';
import { SystemClock } from '../clock/SystemClock';
import { InMemoryReviewSessionRepository } from '../persistence/in-memory/InMemoryReviewSessionRepository';
import { CardController } from './controllers/CardController';
import { MetricController } from './controllers/metricsController';
import { ReviewController } from './controllers/ReviewController';
import { ReviewSessionController } from './controllers/ReviewSessionController';
import { DefaultCurrentUser } from '../user/DefaultCurrentUser';
import { createDemoCards } from '../persistence/in-memory/demoCards';

export interface ContainerOptions {
  withDemoCards?: boolean;
  clock?: ClockPort;
}

export interface AppContainer {
  cardController: CardController;
  metricController: MetricController;
  reviewController: ReviewController;
  reviewSessionController: ReviewSessionController;
}

export function buildContainer({
  withDemoCards = false,
  clock = new SystemClock(),
}: ContainerOptions = {}): AppContainer {
  registerDefaultMetrics();

  const cardRepository = new InMemoryReviewCardRepository(withDemoCards ? createDemoCards() : []);
  const sessionRepository = new InMemoryReviewSessionRepository();
  const currentUser = new DefaultCurrentUser();
  const calendarFirstDay = clock.today();
  const schedulingPolicy = new FixedCalendarSchedulingPolicy(calendarFirstDay);

  const createCardUseCase = new CreateCardUseCase(cardRepository, currentUser);
  const getCardsUseCase = new GetCardsUseCase(cardRepository);
  const evaluateCardMeasureUseCase = new EvaluateCardMeasureUseCase(cardRepository);
  const reviewCardUseCase = new ReviewCardUseCase(cardRepository, sessionRepository, clock);
  const startReviewSessionUseCase = new StartReviewSessionUseCase(
    cardRepository,
    sessionRepository,
    clock,
    schedulingPolicy,
  );

  const cardController = new CardController(createCardUseCase, getCardsUseCase);
  const metricController = new MetricController();
  const reviewController = new ReviewController(evaluateCardMeasureUseCase, reviewCardUseCase);
  const reviewSessionController = new ReviewSessionController(startReviewSessionUseCase);
  return {
    cardController,
    metricController,
    reviewController,
    reviewSessionController,
  };
}
