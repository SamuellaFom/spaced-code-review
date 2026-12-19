import { describe, it, expect } from 'vitest';

function parseTagsInput(raw: string): string[] {
  return raw
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
}

function formatDeviationPercent(deviationRate: number): string {
  return `${(deviationRate * 100).toFixed(1)} %`;
}

describe('Frontend card helpers (unit)', () => {
  it('should split, trim and remove empty tags from user input', () => {
    expect(parseTagsInput(' back, domain , , infra ')).toEqual([
      'back',
      'domain',
      'infra',
    ]);
    expect(parseTagsInput('   ')).toEqual([]);
  });

  it('should format deviation rate as percentage', () => {
    expect(formatDeviationPercent(0.2)).toBe('20.0 %');
    expect(formatDeviationPercent(0.125)).toBe('12.5 %');
  });
});
