import { Request, Response, NextFunction } from 'express';
import { MetricDefinition } from '../../../domain/value-objects/Metric';
import { DEFAULT_METRICS } from '../../../domain/value-objects/registerDefaultMetrics';

function toMetricResponse(metric: MetricDefinition) {
  return {
    code: metric.code,
    label: metric.label,
    unit: metric.unit,
    comparison: metric.comparison,
  };
}

export class MetricController {
  public getMetrics = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(200).json(DEFAULT_METRICS.map(toMetricResponse));
    } catch (error) {
      next(error);
    }
  };
}
