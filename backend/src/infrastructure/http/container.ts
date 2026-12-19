import { Metric } from '../../domain/value-objects/Metric';
import { registerDefaultMetrics } from '../../domain/value-objects/registerDefaultMetrics';
import { InMemoryReviewCardRepository } from '../persistence/in-memory/InMemoryReviewCardRepository';
import { CreateCardUseCase } from '../../application/use-cases/CreateCardUseCase';
import { GetCardsUseCase } from '../../application/use-cases/GetCardsUseCase';
import { CardController } from './controllers/CardController';
import { MetricController } from './controllers/metricsController';
import { DefaultCurrentUser } from '../user/DefaultCurrentUser';

export interface AppContainer {
  cardController: CardController;
  metricController: MetricController;
}

export function buildContainer(): AppContainer {
  if (Metric.all().length === 0) {
    registerDefaultMetrics();
  }

  const cardRepository = new InMemoryReviewCardRepository();

  const currentUser = new DefaultCurrentUser();

  const createCardUseCase = new CreateCardUseCase(cardRepository, currentUser);
  const getCardsUseCase = new GetCardsUseCase(cardRepository);

  const cardController = new CardController(createCardUseCase, getCardsUseCase);
  const metricController = new MetricController();
  return {
    cardController,
    metricController,
  };
}
