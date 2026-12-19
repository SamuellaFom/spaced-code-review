import { NextFunction, Request, Response } from 'express';
import { EvaluateCardMeasureUseCase } from '../../../application/use-cases/EvaluateCardMeasureUseCase';
import { DomainError } from '../../../domain/errors/DomainError';
import { toEvaluationDto } from '../dtos/EvaluationMapper';

function parseMeasuredValue(body: unknown): number {
  const { measuredValue } = (body ?? {}) as Record<string, unknown>;
  if (typeof measuredValue !== 'number') {
    throw new DomainError('measuredValue est obligatoire et doit être un nombre.');
  }
  return measuredValue;
}

export class ReviewController {
  constructor(private readonly evaluateCardMeasureUseCase: EvaluateCardMeasureUseCase) {}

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
}
