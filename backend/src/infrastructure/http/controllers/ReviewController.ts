import { NextFunction, Request, Response } from 'express';
import { EvaluateCardMeasureUseCase } from '../../../application/use-cases/EvaluateCardMeasureUseCase';
import { ReviewCardUseCase } from '../../../application/use-cases/ReviewCardUseCase';
import { DomainError } from '../../../domain/errors/DomainError';
import { toEvaluationDto } from '../dtos/EvaluationMapper';
import { toReviewOutcomeDto } from '../dtos/ReviewOutcomeMapper';

function parseMeasuredValue(body: unknown): number {
  const { measuredValue } = (body ?? {}) as Record<string, unknown>;
  if (typeof measuredValue !== 'number') {
    throw new DomainError('measuredValue est obligatoire et doit être un nombre.');
  }
  return measuredValue;
}

function parseForceConformity(body: unknown): boolean | undefined {
  const { forceConformity } = (body ?? {}) as Record<string, unknown>;
  if (forceConformity !== undefined && typeof forceConformity !== 'boolean') {
    throw new DomainError('forceConformity doit être un booléen.');
  }
  return forceConformity;
}

export class ReviewController {
  constructor(
    private readonly evaluateCardMeasureUseCase: EvaluateCardMeasureUseCase,
    private readonly reviewCardUseCase: ReviewCardUseCase,
  ) {}

  public evaluate = async (
    req: Request<{ cardId: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const measuredValue = parseMeasuredValue(req.body);
      const evaluation = await this.evaluateCardMeasureUseCase.execute(
        req.params.cardId,
        measuredValue,
      );
      res.status(200).json(toEvaluationDto(evaluation));
    } catch (error) {
      next(error);
    }
  };

  public review = async (
    req: Request<{ cardId: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const result = await this.reviewCardUseCase.execute({
        cardId: req.params.cardId,
        measuredValue: parseMeasuredValue(req.body),
        forceConformity: parseForceConformity(req.body),
      });
      res.status(200).json(toReviewOutcomeDto(result));
    } catch (error) {
      next(error);
    }
  };
}
