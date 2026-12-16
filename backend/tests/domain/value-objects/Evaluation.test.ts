import { describe, it, expect, beforeEach } from 'vitest';
import { Evaluation } from '../../../src/domain/value-objects/Evaluation';
import { Metric } from '../../../src/domain/value-objects/Metric';
import { Threshold } from '../../../src/domain/value-objects/Threshold';
import { registerDefaultMetrics } from '../../../src/domain/value-objects/registerDefaultMetrics';
import { DomainError } from '../../../src/domain/errors/DomainError';

describe('Evaluation', () => {
    beforeEach(() => {
        Metric.clearRegistry();
        registerDefaultMetrics();
    });

    const complexity = () => Metric.fromCode('CYCLOMATIC_COMPLEXITY');
    const coverage = () => Metric.fromCode('TEST_COVERAGE');

    it('is CONFORM with a deviation of 0 when the measure respects the threshold', () => {
        const evaluation = Evaluation.of(complexity(), Threshold.create(10), 8);

        expect(evaluation.conformity).toBe('CONFORM');
        expect(evaluation.deviationRate).toBe(0);
        expect(evaluation.isConform).toBe(true);
    });

    it('is a MINOR_DEVIATION at exactly 20 % (threshold 10, measure 12)', () => {
        const evaluation = Evaluation.of(complexity(), Threshold.create(10), 12);

        expect(evaluation.conformity).toBe('MINOR_DEVIATION');
        expect(evaluation.deviationRate).toBeCloseTo(0.2);
    });

    it('is a MAJOR_DEVIATION above 20 % (threshold 10, measure 13)', () => {
        const evaluation = Evaluation.of(complexity(), Threshold.create(10), 13);

        expect(evaluation.conformity).toBe('MAJOR_DEVIATION');
        expect(evaluation.deviationRate).toBeCloseTo(0.3);
    });

    it('follows the direction of the metric (AT_LEAST for coverage)', () => {
        expect(Evaluation.of(coverage(), Threshold.create(80), 90).conformity).toBe('CONFORM');
        expect(Evaluation.of(coverage(), Threshold.create(80), 70).conformity).toBe('MINOR_DEVIATION');
        expect(Evaluation.of(coverage(), Threshold.create(80), 50).conformity).toBe('MAJOR_DEVIATION');
    });

    it('exposes what the API needs: measure, threshold and comparison', () => {
        const evaluation = Evaluation.of(coverage(), Threshold.create(80), 70);

        expect(evaluation.measuredValue).toBe(70);
        expect(evaluation.threshold.value).toBe(80);
        expect(evaluation.comparison).toBe('AT_LEAST');
    });

    it('rejects a negative or non-numeric measure', () => {
        expect(() => Evaluation.of(complexity(), Threshold.create(10), -1)).toThrow(DomainError);
        expect(() => Evaluation.of(complexity(), Threshold.create(10), Number.NaN)).toThrow(DomainError);
    });
});