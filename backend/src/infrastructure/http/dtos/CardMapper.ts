import { ReviewCard } from '../../../domain/entities/ReviewCard';
import type { components } from './swagger.types';

export type CardDto = components['schemas']['Card'];

export function toCardDto(card: ReviewCard): CardDto {
  return {
    id: card.id,
    module: card.module,
    metric: card.metric.code as CardDto['metric'],
    threshold: card.threshold.value,
    tags: [...card.tags],
    level: card.level.code,
    lastReviewDate: card.lastReviewDate,
  };
}
