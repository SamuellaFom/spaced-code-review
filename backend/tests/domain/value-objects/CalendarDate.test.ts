import { describe, it, expect } from 'vitest';
import { CalendarDate } from '../../../src/domain/value-objects/CalendarDate';
import { DomainError } from '../../../src/domain/errors/DomainError';

describe('CalendarDate', () => {
  it('should parse and print a YYYY-MM-DD date', () => {
    expect(CalendarDate.parse('2026-12-16').toString()).toBe('2026-12-16');
  });

  it('should reject a badly formatted date', () => {
    expect(() => CalendarDate.parse('16/12/2026')).toThrow(DomainError);
  });

  it('should reject a date that does not exist', () => {
    expect(() => CalendarDate.parse('2026-02-30')).toThrow(DomainError);
  });

  it('should add days, across months and years', () => {
    expect(CalendarDate.parse('2026-12-30').plusDays(3).toString()).toBe('2027-01-02');
  });

  it('should count the days between two dates', () => {
    const start = CalendarDate.parse('2026-12-01');

    expect(CalendarDate.parse('2026-12-14').daysSince(start)).toBe(13);
  });

  it('should compare two dates', () => {
    const today = CalendarDate.parse('2026-12-16');

    expect(today.isBefore(today.plusDays(1))).toBe(true);
    expect(today.isBefore(today)).toBe(false);
    expect(today.equals(CalendarDate.parse('2026-12-16'))).toBe(true);
  });
});
