import { Router } from 'express';
import { MetricController } from '../controllers/metricsController';

export function createMetricRouter(controller: MetricController): Router {
  const router = Router();

  router.get('/', controller.getMetrics);

  return router;
}

