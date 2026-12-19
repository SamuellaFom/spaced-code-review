import { ReviewCard } from '../../../domain/entities/ReviewCard';
import { ReviewCardRepository } from '../../../domain/ports/ReviewCardRepository';

export class InMemoryReviewCardRepository implements ReviewCardRepository {
  private readonly cards = new Map<string, ReviewCard>();

  public constructor(initialCards: readonly ReviewCard[] = []) {
    initialCards.forEach((card) => this.cards.set(card.id, card));
  }

  public async save(card: ReviewCard): Promise<void> {
    this.cards.set(card.id, card);
  }

  public async findById(id: string): Promise<ReviewCard | null> {
    return this.cards.get(id) ?? null;
  }

  public async findAll(): Promise<ReviewCard[]> {
    return [...this.cards.values()];
  }

  public async findByTags(tags: string[]): Promise<ReviewCard[]> {
    return Array.from(this.cards.values()).filter((card) =>
      card.tags.some((tag) => tags.includes(tag)),
    );
  }
}
