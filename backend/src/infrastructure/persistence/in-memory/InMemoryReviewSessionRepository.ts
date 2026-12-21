import { ReviewSession } from '../../../domain/entities/ReviewSession';
import { ReviewSessionRepository } from '../../../domain/ports/ReviewSessionRepository';
import { CalendarDate } from '../../../domain/value-objects/CalendarDate';

export class InMemoryReviewSessionRepository implements ReviewSessionRepository {
  private readonly sessions = new Map<string, ReviewSession>();

  public async save(session: ReviewSession): Promise<void> {
    this.sessions.set(session.date.toString(), session);
  }

  public async findByDate(date: CalendarDate): Promise<ReviewSession | null> {
    return this.sessions.get(date.toString()) ?? null;
  }

  public async findLatest(): Promise<ReviewSession | null> {
    return (
      [...this.sessions.values()].sort((first, second) => second.date.daysSince(first.date))[0] ??
      null
    );
  }
}
