import { ReviewSession } from '../entities/ReviewSession';
import { CalendarDate } from '../value-objects/CalendarDate';

export interface ReviewSessionRepository {
  save(session: ReviewSession): Promise<void>;
  findByDate(date: CalendarDate): Promise<ReviewSession | null>;
  findLatest(): Promise<ReviewSession | null>;
}
