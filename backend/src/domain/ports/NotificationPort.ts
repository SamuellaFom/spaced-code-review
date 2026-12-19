export interface NotificationPort {
  notifyReviewAvailable(userId: string, cardIds: readonly string[]): Promise<void>;
}
