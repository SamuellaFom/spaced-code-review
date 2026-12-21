import { Metric, MetricDefinition } from './Metric';

export const DEFAULT_METRICS: readonly MetricDefinition[] = [
  {
    code: 'TEST_COVERAGE',
    label: 'Couverture de test',
    unit: '%',
    comparison: 'AT_LEAST',
  },
  {
    code: 'CYCLOMATIC_COMPLEXITY',
    label: 'Complexité cyclomatique maximale',
    unit: '',
    comparison: 'AT_MOST',
  },
  {
    code: 'FUNCTION_LENGTH',
    label: 'Longueur maximale d’une fonction',
    unit: 'lignes',
    comparison: 'AT_MOST',
  },
  {
    code: 'PARAMETER_COUNT',
    label: 'Nombre maximal de paramètres',
    unit: '',
    comparison: 'AT_MOST',
  },
  {
    code: 'DUPLICATION_RATE',
    label: 'Taux de duplication',
    unit: '%',
    comparison: 'AT_MOST',
  },
];

export function registerDefaultMetrics(): void {
  const registeredCodes = new Set(Metric.all().map((metric) => metric.code));
  DEFAULT_METRICS.filter((metric) => !registeredCodes.has(metric.code)).forEach((metric) => {
    Metric.register(metric);
  });
}
