import { afterEach, describe, expect, it, vi } from 'vitest';
import { SystemClock } from '../../../src/infrastructure/clock/SystemClock';

describe('SystemClock', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the current calendar date without a time', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 16, 14, 30, 0));

    expect(new SystemClock().today()).toBe('2026-12-16');
  });

  it('pads years below 1000 to preserve the YYYY-MM-DD format', () => {
    vi.useFakeTimers();
    const date = new Date(0);
    date.setFullYear(42, 0, 2);
    vi.setSystemTime(date);

    expect(new SystemClock().today()).toBe('0042-01-02');
  });
});
