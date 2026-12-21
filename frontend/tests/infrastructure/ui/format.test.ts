import { describe, expect, it } from 'vitest';
import { conformityLabel, formatDeviationRate } from '../../../src/infrastructure/ui/format';

describe('format', () => {
  it('should show a deviation rate as a rounded percentage', () => {
    expect(formatDeviationRate(0)).toBe('0 %');
    expect(formatDeviationRate(0.2)).toBe('20 %');
    expect(formatDeviationRate(0.125)).toBe('13 %');
  });

  it('should name each conformity in French', () => {
    expect(conformityLabel('CONFORM')).toBe('Conforme');
    expect(conformityLabel('MINOR_DEVIATION')).toBe('Écart mineur');
    expect(conformityLabel('MAJOR_DEVIATION')).toBe('Écart majeur');
  });
});
