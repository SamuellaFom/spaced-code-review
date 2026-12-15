import { DomainError } from '../errors/DomainError';
import { Threshold } from './Threshold';

export type ComparisonDirection = 'AT_LEAST' | 'AT_MOST';

export interface MetricDefinition {
  readonly code: string;
  readonly label: string;
  readonly unit: string;
  readonly comparison: ComparisonDirection;
}

export class Metric {
  private static readonly registry = new Map<string, Metric>();

  public readonly code: string;
  public readonly label: string;
  public readonly unit: string;
  public readonly comparison: ComparisonDirection;

  private constructor(definition: MetricDefinition) {
    this.code = definition.code;
    this.label = definition.label;
    this.unit = definition.unit;
    this.comparison = definition.comparison;
  }

  public static register(definition: MetricDefinition): Metric {
    if (Metric.registry.has(definition.code)) {
      throw new DomainError(`La métrique "${definition.code}" est déjà enregistrée.`);
    }

    const metric = new Metric(definition);
    Metric.registry.set(definition.code, metric);
    return metric;
  }

  public static fromCode(code: string): Metric {
    const metric = Metric.registry.get(code);
    if (!metric) {
      throw new DomainError(`Métrique inconnue : "${code}".`);
    }
    return metric;
  }

  public static all(): Metric[] {
    return Array.from(Metric.registry.values());
  }

  public isSatisfiedBy(measuredValue: number, threshold: Threshold): boolean {
    if (this.comparison === 'AT_LEAST') {
      return measuredValue >= threshold.value;
    }
    return measuredValue <= threshold.value;
  }

  public equals(other: Metric): boolean {
    return this.code === other.code;
  }

  public static clearRegistry(): void {
    Metric.registry.clear();
  }
}
