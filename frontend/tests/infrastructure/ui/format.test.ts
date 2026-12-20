import { describe, expect, it } from 'vitest';
import {
  conformityLabel,
  formatDeviationRate,
  levelLabel,
  toErrorMessage,
} from '../../../src/infrastructure/ui/format';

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

  it('should name a level by its number, and the stabilized state', () => {
    expect(levelLabel('LEVEL_1')).toBe('Niveau 1');
    expect(levelLabel('LEVEL_6')).toBe('Niveau 6');
    expect(levelLabel('STABILIZED')).toBe('Stabilisée');
  });

  it('should read the message of an error, with a fallback for anything else', () => {
    expect(toErrorMessage(new Error('Fiche introuvable'))).toBe('Fiche introuvable');
    expect(toErrorMessage('boom')).toBe('Une erreur est survenue.');
  });
});
