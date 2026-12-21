import { Evaluation } from '../../../domain/value-objects/Evaluation';
import type { components } from './swagger.types';

export type EvaluationDto = components['schemas']['Evaluation'];

export function toEvaluationDto(evaluation: Evaluation): EvaluationDto {
  return {
    measuredValue: evaluation.measuredValue,
    threshold: evaluation.threshold.value,
    comparison: evaluation.comparison,
    deviationRate: evaluation.deviationRate,
    conformity: evaluation.conformity,
  };
}
