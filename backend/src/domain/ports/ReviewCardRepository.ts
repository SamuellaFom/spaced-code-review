import { ReviewCard } from '../entities/ReviewCard';

export interface ReviewCardRepository {
  save(card: ReviewCard): Promise<void>;
  findById(id: string): Promise<ReviewCard | null>;
  findAll(): Promise<ReviewCard[]>;
  findByTags(tags: string[]): Promise<ReviewCard[]>;
}
