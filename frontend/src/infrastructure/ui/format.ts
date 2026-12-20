import type { Conformity, Level } from '../../domain/models';

const CONFORMITY_LABELS: Record<Conformity, string> = {
  CONFORM: 'Conforme',
  MINOR_DEVIATION: 'Écart mineur',
  MAJOR_DEVIATION: 'Écart majeur',
};

const DEFAULT_ERROR_MESSAGE = 'Une erreur est survenue.';

export function formatDeviationRate(deviationRate: number): string {
  return `${Math.round(deviationRate * 100)} %`;
}

export function conformityLabel(conformity: Conformity): string {
  return CONFORMITY_LABELS[conformity];
}

export function levelLabel(level: Level): string {
  return level === 'STABILIZED' ? 'Stabilisée' : `Niveau ${level.replace('LEVEL_', '')}`;
}

export function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : DEFAULT_ERROR_MESSAGE;
}
