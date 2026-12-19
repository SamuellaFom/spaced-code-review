import { CurrentUserPort } from '../../domain/ports/CurrentUserPort';

export const DEFAULT_USER_ID = 'default-user';

export class DefaultCurrentUser implements CurrentUserPort {
  public getCurrentUserId(): string {
    return DEFAULT_USER_ID;
  }
}
