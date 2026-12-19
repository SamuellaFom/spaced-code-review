import cors from 'cors';
import express, { Express } from 'express';
import { AppContainer } from './container';
import { errorHandler } from './middlewares/errorHandler';
import { createCardRouter } from './routes/cardRoutes';
import { createMetricRouter } from './routes/metricsRouter';
import { createReviewRouter } from './routes/reviewRoutes';
import { createReviewSessionRouter } from './routes/reviewSessionRoutes';

export function createApp(container: AppContainer): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_request, response) => {
    response.status(200).json({ status: 'OK' });
  });

  app.use('/cards', createCardRouter(container.cardController));
  app.use('/cards', createReviewRouter(container.reviewController));
  app.use('/metrics', createMetricRouter(container.metricController));
  app.use('/review-sessions', createReviewSessionRouter(container.reviewSessionController));

  app.use(errorHandler);
  return app;
}
