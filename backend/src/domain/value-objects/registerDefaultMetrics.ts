import { Metric } from './Metric';

export function registerDefaultMetrics(): void {
  Metric.register({ code: 'TEST_COVERAGE', unit: '%', comparison: 'AT_LEAST' });
  Metric.register({ code: 'CYCLOMATIC_COMPLEXITY', unit: '', comparison: 'AT_MOST' });
  Metric.register({ code: 'FUNCTION_LENGTH', unit: 'lines', comparison: 'AT_MOST' });
  Metric.register({ code: 'PARAMETER_COUNT', unit: '', comparison: 'AT_MOST' });
  Metric.register({ code: 'DUPLICATION_RATE', unit: '%', comparison: 'AT_MOST' });
}
