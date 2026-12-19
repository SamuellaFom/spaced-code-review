import { Router } from 'express';
import { getMetrics } from '../controllers/metricsController';

export const metricsRouter = Router();

metricsRouter.get('/metrics', getMetrics);
