import { Router } from 'express';
import { ReviewController } from '../controllers/ReviewController';

/** Routes under /cards/{cardId}: evaluation (simulation) and review. */
export function createReviewRouter(controller: ReviewController): Router {
  const router = Router();

  router.post('/:cardId/evaluation', controller.evaluate);
  router.patch('/:cardId/review', controller.review);

  return router;
}
