import type { Conformity } from '../../domain/models';

const CONFORMITY_LABELS: Record<Conformity, string> = {
  CONFORM: 'Conforme',
  MINOR_DEVIATION: 'Écart mineur',
  MAJOR_DEVIATION: 'Écart majeur',
};

export function formatDeviationRate(deviationRate: number): string {
  return `${Math.round(deviationRate * 100)} %`;
}

export function conformityLabel(conformity: Conformity): string {
  return CONFORMITY_LABELS[conformity];
}
