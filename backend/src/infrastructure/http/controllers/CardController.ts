import { Request, Response, NextFunction } from 'express';
import { CreateCardUseCase } from '../../../application/use-cases/CreateCardUseCase';
import { GetCardsUseCase } from '../../../application/use-cases/GetCardsUseCase';
import { ReviewCard } from '../../../domain/entities/ReviewCard';

function toCardResponse(card: ReviewCard) {
  return {
    id: card.id,
    module: card.module,
    metric: card.metric.code,
    threshold: card.threshold.value,
    level: card.level.code,
    tags: card.tags,
  };
}

function parseTagsQuery(rawTags: unknown): string[] | undefined {
  if (Array.isArray(rawTags)) {
    return rawTags.map(String);
  }
  if (typeof rawTags === 'string') {
    return [rawTags];
  }
  return undefined;
}

export class CardController {
  constructor(
    private readonly createCardUseCase: CreateCardUseCase,
    private readonly getCardsUseCase: GetCardsUseCase
  ) {}

  public getAll = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const tags = parseTagsQuery(req.query.tags);
      const cards = await this.getCardsUseCase.execute(tags);
      res.status(200).json(cards.map(toCardResponse));
    } catch (error) {
      next(error);
    }
  };

  public create = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const card = await this.createCardUseCase.execute({
        module: req.body?.module,
        metric: req.body?.metric,
        threshold: req.body?.threshold,
        tags: req.body?.tags,
      });

      res.status(201).json(toCardResponse(card));
    } catch (error) {
      next(error);
    }
  };
}
