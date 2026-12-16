import { describe, expect, it } from 'vitest';
import { FixedClock } from '../../../src/infrastructure/clock/FixedClock';

describe('FixedClock', () => {
  it('always returns the date injected at construction', () => {
    const clock = new FixedClock('2026-12-16');

    expect(clock.today()).toBe('2026-12-16');
  });
});
