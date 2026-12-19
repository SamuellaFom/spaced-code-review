import { describe, expect, it } from 'vitest';
import { CalendarDate } from '../../src/domain/value-objects/CalendarDate';
import { FixedClock } from './FixedClock';

describe('FixedClock', () => {
  it('always returns the date injected at construction', () => {
    const date = CalendarDate.parse('2026-12-16');

    expect(new FixedClock(date).today()).toBe(date);
  });
});
