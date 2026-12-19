export interface UserRepository {
  existsById(userId: string): Promise<boolean>;
}
