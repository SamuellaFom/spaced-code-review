import { Request, Response, NextFunction } from 'express';
import { CreateCardUseCase } from '../../../application/use-cases/CreateCardUseCase';
import { GetCardsUseCase } from '../../../application/use-cases/GetCardsUseCase';
import { toCardDto } from '../dtos/CardMapper';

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
    private readonly getCardsUseCase: GetCardsUseCase,
  ) {}

  public getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tags = parseTagsQuery(req.query.tags);
      const cards = await this.getCardsUseCase.execute(tags);
      res.status(200).json(cards.map(toCardDto));
    } catch (error) {
      next(error);
    }
  };

  public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const card = await this.createCardUseCase.execute({
        module: req.body?.module,
        metric: req.body?.metric,
        threshold: req.body?.threshold,
        tags: req.body?.tags,
      });

      res.status(201).json(toCardDto(card));
    } catch (error) {
      next(error);
    }
  };
}
