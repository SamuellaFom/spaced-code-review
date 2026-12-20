import { NextFunction, Request, Response } from 'express';
import {
  StartReviewSessionInput,
  StartReviewSessionUseCase,
} from '../../../application/use-cases/StartReviewSessionUseCase';
import { DomainError } from '../../../domain/errors/DomainError';
import { toReviewSessionDto } from '../dtos/ReviewSessionMapper';

function parseStartSessionBody(body: unknown): StartReviewSessionInput {
  if (Array.isArray(body)) {
    throw new DomainError('Le corps de la requête doit être un objet JSON.');
  }

  const { date } = (body ?? {}) as Record<string, unknown>;

  if (date !== undefined && typeof date !== 'string') {
    throw new DomainError('date doit être une chaîne au format YYYY-MM-DD.');
  }

  return { date };
}

export class ReviewSessionController {
  constructor(private readonly startReviewSessionUseCase: StartReviewSessionUseCase) {}

  public start = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const started = await this.startReviewSessionUseCase.execute(parseStartSessionBody(req.body));
      res.status(201).json(toReviewSessionDto(started));
    } catch (error) {
      next(error);
    }
  };
}
