import { Metric } from './Metric';

export function registerDefaultMetrics(): void {
  Metric.register({
    code: 'TEST_COVERAGE',
    label: 'Couverture de test',
    unit: '%',
    comparison: 'AT_LEAST',
  });
  Metric.register({
    code: 'CYCLOMATIC_COMPLEXITY',
    label: 'Complexité cyclomatique maximale',
    unit: '',
    comparison: 'AT_MOST',
  });
  Metric.register({
    code: 'FUNCTION_LENGTH',
    label: 'Longueur maximale d’une fonction',
    unit: 'lignes',
    comparison: 'AT_MOST',
  });
  Metric.register({
    code: 'PARAMETER_COUNT',
    label: 'Nombre maximal de paramètres',
    unit: '',
    comparison: 'AT_MOST',
  });
  Metric.register({
    code: 'DUPLICATION_RATE',
    label: 'Taux de duplication',
    unit: '%',
    comparison: 'AT_MOST',
  });
}
