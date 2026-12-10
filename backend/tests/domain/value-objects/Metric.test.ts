import { describe, it, expect } from 'vitest';
import { Metric } from '../../../src/domain/value-objects/Metric';
import { Threshold } from '../../../src/domain/value-objects/Threshold';
import { DomainError } from '../../../src/domain/errors/DomainError';

describe('Metric Value Object', () => {
  
  Metric.register({ code: 'TEST_COVERAGE', unit: '%', comparison: 'AT_LEAST' });
  Metric.register({ code: 'CYCLOMATIC_COMPLEXITY', unit: '', comparison: 'AT_MOST' });
  Metric.register({ code: 'FUNCTION_LENGTH', unit: 'lines', comparison: 'AT_MOST' });
  Metric.register({ code: 'PARAMETER_COUNT', unit: '', comparison: 'AT_MOST' });
  Metric.register({ code: 'DUPLICATION_RATE', unit: '%', comparison: 'AT_MOST' });

  it('should create TEST_COVERAGE with % unit and AT_LEAST comparison', () => {
    const metric = Metric.fromCode('TEST_COVERAGE');

    expect(metric.code).toBe('TEST_COVERAGE');
    expect(metric.unit).toBe('%');
    expect(metric.comparison).toBe('AT_LEAST');
  });

  it('should create the 4 AT_MOST metrics with their expected units', () => {
    const complexity = Metric.fromCode('CYCLOMATIC_COMPLEXITY');
    const length = Metric.fromCode('FUNCTION_LENGTH');
    const params = Metric.fromCode('PARAMETER_COUNT');
    const duplication = Metric.fromCode('DUPLICATION_RATE');

    expect(complexity.comparison).toBe('AT_MOST');
    expect(complexity.unit).toBe('');

    expect(length.comparison).toBe('AT_MOST');
    expect(length.unit).toBe('lines');

    expect(params.comparison).toBe('AT_MOST');
    expect(params.unit).toBe('');

    expect(duplication.comparison).toBe('AT_MOST');
    expect(duplication.unit).toBe('%');
  });

  it('should throw a DomainError when metric code is unknown', () => {
    expect(() => Metric.fromCode('UNKNOWN_METRIC')).toThrow(DomainError);
  });

  it('should evaluate AT_LEAST conformity properly', () => {
    const coverage = Metric.fromCode('TEST_COVERAGE');
    const threshold = Threshold.create(80);

    expect(coverage.isSatisfiedBy(80, threshold)).toBe(true);
    expect(coverage.isSatisfiedBy(85, threshold)).toBe(true);
    expect(coverage.isSatisfiedBy(79.9, threshold)).toBe(false);
  });

  it('should evaluate AT_MOST conformity properly', () => {
    const complexity = Metric.fromCode('CYCLOMATIC_COMPLEXITY');
    const threshold = Threshold.create(10);

    expect(complexity.isSatisfiedBy(10, threshold)).toBe(true);
    expect(complexity.isSatisfiedBy(7, threshold)).toBe(true);
    expect(complexity.isSatisfiedBy(11, threshold)).toBe(false);
  });

  it('should return all 5 official metrics', () => {
    expect(Metric.all()).toHaveLength(5);
  });

  it('should compare two Metrics by value (equality)', () => {
    const m1 = Metric.fromCode('TEST_COVERAGE');
    const m2 = Metric.fromCode('TEST_COVERAGE');
    const m3 = Metric.fromCode('FUNCTION_LENGTH');

    expect(m1.equals(m2)).toBe(true);
    expect(m1.equals(m3)).toBe(false);
  });
});
