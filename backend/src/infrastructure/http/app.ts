import cors from 'cors';
import express from 'express';
import { registerDefaultMetrics } from '../../domain/value-objects/registerDefaultMetrics';
import { getMetrics } from './controllers/metricsController';

export function createApp(): express.Express {
  ensureDefaultMetrics();
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.get('/health', (_request, response) => response.status(200).json({ status: 'OK' }));
  app.get('/metrics', getMetrics);
  return app;
}

function ensureDefaultMetrics(): void {
  registerDefaultMetrics();
}
