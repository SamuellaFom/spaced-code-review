import { Request, Response, NextFunction } from 'express';
import {
  CreateCardUseCase,
  CreateCardInput,
} from '../../../application/use-cases/CreateCardUseCase';
import { GetCardsUseCase } from '../../../application/use-cases/GetCardsUseCase';
import { DomainError } from '../../../domain/errors/DomainError';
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

function parseCreateCardBody(body: unknown): CreateCardInput {
  const { module, metric, threshold, tags } = (body ?? {}) as Record<string, unknown>;

  if (typeof module !== 'string' || typeof metric !== 'string' || typeof threshold !== 'number') {
    throw new DomainError('module, metric et threshold sont obligatoires.');
  }
  if (
    tags !== undefined &&
    !(Array.isArray(tags) && tags.every((tag) => typeof tag === 'string'))
  ) {
    throw new DomainError('tags doit être une liste de chaînes.');
  }

  return { module, metric, threshold, tags };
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
      const card = await this.createCardUseCase.execute(parseCreateCardBody(req.body));

      res.status(201).json(toCardDto(card));
    } catch (error) {
      next(error);
    }
  };
}
