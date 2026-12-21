import { describe, expect, it } from 'vitest';
import { conformityLabel, formatDeviationRate } from '../../../src/infrastructure/ui/format';

describe('format', () => {
  it('should show a deviation rate as a percentage with at most one decimal', () => {
    expect(formatDeviationRate(0)).toBe('0 %');
    expect(formatDeviationRate(0.2)).toBe('20 %');
    expect(formatDeviationRate(0.125)).toBe('12,5 %');
  });

  it('should not round a deviation across the 20 % limit', () => {
    expect(formatDeviationRate(0.196)).toBe('19,6 %');
    expect(formatDeviationRate(0.204)).toBe('20,4 %');
  });

  it('should name each conformity in French', () => {
    expect(conformityLabel('CONFORM')).toBe('Conforme');
    expect(conformityLabel('MINOR_DEVIATION')).toBe('Écart mineur');
    expect(conformityLabel('MAJOR_DEVIATION')).toBe('Écart majeur');
  });
});
