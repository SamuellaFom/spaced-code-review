import { Router } from 'express';
import { ReviewSessionController } from '../controllers/ReviewSessionController';

export function createReviewSessionRouter(controller: ReviewSessionController): Router {
  const router = Router();

  router.post('/', controller.start);

  return router;
}
