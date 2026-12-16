import { describe, it, expect, beforeEach } from 'vitest';
import { Metric } from '../../../src/domain/value-objects/Metric';
import { registerDefaultMetrics } from '../../../src/domain/value-objects/registerDefaultMetrics'
import { Threshold } from '../../../src/domain/value-objects/Threshold';
import { DomainError } from '../../../src/domain/errors/DomainError';

describe('Metric Value Object', () => {
  beforeEach(() => {
    Metric.clearRegistry();
    registerDefaultMetrics();
  });

  it('should return all 5 official metrics', () => {
    expect(Metric.all()).toHaveLength(5);
  });

  it('should register only missing default metrics', () => {
    registerDefaultMetrics();

    expect(Metric.all()).toHaveLength(5);
  });
  
  it('should register all official metrics correctly', () => {
    const coverage = Metric.fromCode('TEST_COVERAGE');
    expect(coverage.label).toBe('Couverture de test');
    expect(coverage.unit).toBe('%');
    expect(coverage.comparison).toBe('AT_LEAST');

    const length = Metric.fromCode('FUNCTION_LENGTH');
    expect(length.label).toBe('Longueur maximale d’une fonction');
    expect(length.unit).toBe('lignes');
    expect(length.comparison).toBe('AT_MOST');
  });

  it('should throw a DomainError when registering a duplicate metric code', () => {
    expect(() =>
      Metric.register({
        code: 'TEST_COVERAGE',
        label: 'Doublon',
        unit: '%',
        comparison: 'AT_LEAST',
      })
    ).toThrow(DomainError);
  });

  it('should throw a DomainError when metric code is unknown', () => {
    expect(() => Metric.fromCode('UNKNOWN_METRIC')).toThrow(DomainError);
  });

  it('should evaluate AT_LEAST and AT_MOST conformity properly', () => {
    const coverage = Metric.fromCode('TEST_COVERAGE');
    const complexity = Metric.fromCode('CYCLOMATIC_COMPLEXITY');

    expect(coverage.isSatisfiedBy(80, Threshold.create(80))).toBe(true);
    expect(coverage.isSatisfiedBy(79, Threshold.create(80))).toBe(false);
    expect(complexity.isSatisfiedBy(10, Threshold.create(10))).toBe(true);
    expect(complexity.isSatisfiedBy(11, Threshold.create(10))).toBe(false);
  });

  it('should compare two Metrics by value', () => {
    const m1 = Metric.fromCode('TEST_COVERAGE');
    const m2 = Metric.fromCode('TEST_COVERAGE');
    const m3 = Metric.fromCode('FUNCTION_LENGTH');

    expect(m1.equals(m2)).toBe(true);
    expect(m1.equals(m3)).toBe(false);
  });
});
