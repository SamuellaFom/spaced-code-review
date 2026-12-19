import { Router } from 'express';
import { CardController } from '../controllers/CardController';

export function createCardRouter(controller: CardController): Router {
  const router = Router();

  router.get('/', controller.getAll);
  router.post('/', controller.create);

  return router;
}
