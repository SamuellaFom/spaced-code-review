import cors from 'cors';
import express from 'express';
import { errorHandler } from './middlewares/errorHandler';

export function createApp(): express.Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_request, response) => {
    response.status(200).json({ status: 'OK' });
  });

  app.use(errorHandler);
  return app;
}
