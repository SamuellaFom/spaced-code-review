import type { Conformity } from '../../domain/models';

const CONFORMITY_LABELS: Record<Conformity, string> = {
  CONFORM: 'Conforme',
  MINOR_DEVIATION: 'Écart mineur',
  MAJOR_DEVIATION: 'Écart majeur',
};
const PERCENT_FORMAT = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });

export function formatDeviationRate(deviationRate: number): string {
  return `${PERCENT_FORMAT.format(deviationRate * 100)} %`;
}

export function conformityLabel(conformity: Conformity): string {
  return CONFORMITY_LABELS[conformity];
}
