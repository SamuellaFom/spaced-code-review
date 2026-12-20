import { StartedReviewSession } from '../../../application/use-cases/StartReviewSessionUseCase';
import { toCardDto } from './CardMapper';
import type { components } from './swagger.types';

export type ReviewSessionDto = components['schemas']['ReviewSession'];

export function toReviewSessionDto({ session, cards }: StartedReviewSession): ReviewSessionDto {
  return {
    date: session.date.toString(),
    cards: cards.map(toCardDto),
  };
}
