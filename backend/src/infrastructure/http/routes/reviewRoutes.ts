import { Router } from 'express';
import { ReviewController } from '../controllers/ReviewController';

export function createReviewRouter(controller: ReviewController): Router {
  const router = Router();

  router.post('/:cardId/evaluation', controller.evaluate);
  router.patch('/:cardId/review', controller.review);

  return router;
}
