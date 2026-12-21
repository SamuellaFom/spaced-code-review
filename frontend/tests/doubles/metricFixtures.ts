import type { Metric } from '../../src/domain/models';

export const COVERAGE_METRIC: Metric = {
  code: 'TEST_COVERAGE',
  label: 'Couverture de test',
  unit: '%',
  comparison: 'AT_LEAST',
};

export const COMPLEXITY_METRIC: Metric = {
  code: 'CYCLOMATIC_COMPLEXITY',
  label: 'Complexité cyclomatique maximale',
  unit: '',
  comparison: 'AT_MOST',
};

export const LENGTH_METRIC: Metric = {
  code: 'FUNCTION_LENGTH',
  label: 'Longueur maximale d’une fonction',
  unit: 'lignes',
  comparison: 'AT_MOST',
};

export const ALL_METRICS: Metric[] = [COVERAGE_METRIC, COMPLEXITY_METRIC, LENGTH_METRIC];
