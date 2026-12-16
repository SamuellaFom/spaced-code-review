import { DomainError } from '../errors/DomainError';
import { Deviation } from './Deviation';
import { ComparisonDirection, Metric } from './Metric';
import { Threshold } from './Threshold';

export type Conformity = 'CONFORM' | 'MINOR_DEVIATION' | 'MAJOR_DEVIATION';

interface EvaluationProps {
    readonly measuredValue: number;
    readonly threshold: Threshold;
    readonly comparison: ComparisonDirection;
    readonly deviationRate: number;
    readonly conformity: Conformity;
}

export class Evaluation {
    private constructor(private readonly props: EvaluationProps) { }

    public static of(metric: Metric, threshold: Threshold, measuredValue: number): Evaluation {
        Evaluation.ensureValidMeasure(measuredValue);
        const common = { measuredValue, threshold, comparison: metric.comparison };

        if (metric.isSatisfiedBy(measuredValue, threshold)) {
            return new Evaluation({ ...common, deviationRate: 0, conformity: 'CONFORM' });
        }

        const deviation = Deviation.between(measuredValue, threshold);
        const conformity = deviation.isMinor ? 'MINOR_DEVIATION' : 'MAJOR_DEVIATION';
        return new Evaluation({ ...common, deviationRate: deviation.rate, conformity });
    }

    public get measuredValue(): number {
        return this.props.measuredValue;
    }

    public get threshold(): Threshold {
        return this.props.threshold;
    }

    public get comparison(): ComparisonDirection {
        return this.props.comparison;
    }

    public get deviationRate(): number {
        return this.props.deviationRate;
    }

    public get conformity(): Conformity {
        return this.props.conformity;
    }

    public get isConform(): boolean {
        return this.props.conformity === 'CONFORM';
    }

    private static ensureValidMeasure(measuredValue: number): void {
        if (!Number.isFinite(measuredValue) || measuredValue < 0) {
            throw new DomainError('La mesure doit être un nombre positif ou nul.');
        }
    }
}