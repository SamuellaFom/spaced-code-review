import { ReviewResult } from '../../../domain/entities/ReviewCard';
import { toCardDto } from './CardMapper';
import { toEvaluationDto } from './EvaluationMapper';
import type { components } from './swagger.types';

export type ReviewOutcomeDto = components['schemas']['ReviewOutcome'];

export function toReviewOutcomeDto(result: ReviewResult): ReviewOutcomeDto {
  return {
    card: toCardDto(result.card),
    evaluation: toEvaluationDto(result.evaluation),
    previousLevel: result.previousLevel.code,
    waived: result.waived,
  };
}
