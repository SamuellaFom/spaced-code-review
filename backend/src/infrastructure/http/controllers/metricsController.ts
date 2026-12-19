import { Request, Response, NextFunction } from 'express';
import { Metric } from '../../../domain/value-objects/Metric';

function toMetricResponse(metric: Metric) {
  return {
    code: metric.code,
    label: metric.label,
    unit: metric.unit,
    comparison: metric.comparison,
  };
}

export class MetricController {
  public getMetrics = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const metrics = Metric.all();
      res.status(200).json(metrics.map(toMetricResponse));
    } catch (error) {
      next(error);
    }
  };
}
