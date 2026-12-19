import { describe, expect, it } from 'vitest';
import {
  DEFAULT_USER_ID,
  DefaultCurrentUser,
} from '../../../src/infrastructure/user/DefaultCurrentUser';

describe('DefaultCurrentUser', () => {
  it('always returns the default user id', () => {
    expect(new DefaultCurrentUser().getCurrentUserId()).toBe(DEFAULT_USER_ID);
  });
});
