import { describe, expect, it } from 'vitest';
import {
  errorMessage,
  formatThreshold,
  levelLabel,
} from '../../../src/infrastructure/ui/cardFormat';

describe('cardFormat', () => {
  it('should name a level by its number, and the stabilized state', () => {
    expect(levelLabel('LEVEL_1')).toBe('Niveau 1');
    expect(levelLabel('LEVEL_6')).toBe('Niveau 6');
    expect(levelLabel('STABILIZED')).toBe('Stabilisée');
  });

  it('should put the unit after the threshold, when there is one', () => {
    expect(formatThreshold(80, '%')).toBe('80 %');
    expect(formatThreshold(30, 'lignes')).toBe('30 lignes');
    expect(formatThreshold(10, '')).toBe('10');
  });

  it('should read the message of an error, with a fallback for anything else', () => {
    expect(errorMessage(new Error('Fiche introuvable'))).toBe('Fiche introuvable');
    expect(errorMessage('oups')).toBe('Une erreur est survenue.');
  });
});
