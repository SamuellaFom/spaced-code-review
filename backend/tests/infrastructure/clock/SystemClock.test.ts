import { afterEach, describe, expect, it, vi } from 'vitest';
import { SystemClock } from '../../../src/infrastructure/clock/SystemClock';

describe('SystemClock', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the current calendar date without a time', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 16, 14, 30, 0));

    expect(new SystemClock().today().toString()).toBe('2026-12-16');
  });
});
