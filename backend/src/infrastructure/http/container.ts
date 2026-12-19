import { registerDefaultMetrics } from '../../domain/value-objects/registerDefaultMetrics';
import { InMemoryReviewCardRepository } from '../persistence/in-memory/InMemoryReviewCardRepository';
import { CreateCardUseCase } from '../../application/use-cases/CreateCardUseCase';
import { GetCardsUseCase } from '../../application/use-cases/GetCardsUseCase';
import { EvaluateCardMeasureUseCase } from '../../application/use-cases/EvaluateCardMeasureUseCase';
import { CardController } from './controllers/CardController';
import { MetricController } from './controllers/metricsController';
import { ReviewController } from './controllers/ReviewController';
import { DefaultCurrentUser } from '../user/DefaultCurrentUser';
import { createDemoCards } from '../persistence/in-memory/demoCards';

export interface ContainerOptions {
  withDemoCards?: boolean;
}

export interface AppContainer {
  cardController: CardController;
  metricController: MetricController;
  reviewController: ReviewController;
}

export function buildContainer({ withDemoCards = false }: ContainerOptions = {}): AppContainer {
  registerDefaultMetrics();

  const cardRepository = new InMemoryReviewCardRepository(withDemoCards ? createDemoCards() : []);
  const currentUser = new DefaultCurrentUser();

  const createCardUseCase = new CreateCardUseCase(cardRepository, currentUser);
  const getCardsUseCase = new GetCardsUseCase(cardRepository);
  const evaluateCardMeasureUseCase = new EvaluateCardMeasureUseCase(cardRepository);

  const cardController = new CardController(createCardUseCase, getCardsUseCase);
  const metricController = new MetricController();
  const reviewController = new ReviewController(evaluateCardMeasureUseCase);
  return {
    cardController,
    metricController,
    reviewController,
  };
}
