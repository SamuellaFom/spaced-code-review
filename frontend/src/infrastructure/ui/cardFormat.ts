import type { Level } from '../../domain/models';

export function levelLabel(level: Level): string {
  return level === 'STABILIZED' ? 'Stabilisée' : `Niveau ${level.replace('LEVEL_', '')}`;
}

export function formatThreshold(threshold: number, unit: string): string {
  return unit === '' ? String(threshold) : `${threshold} ${unit}`;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Une erreur est survenue.';
}
