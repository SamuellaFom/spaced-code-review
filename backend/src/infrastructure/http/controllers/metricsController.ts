import type { RequestHandler } from 'express';
import { Metric } from '../../../domain/value-objects/Metric';

export const getMetrics: RequestHandler = (_request, response) => {
  response.status(200).json(
    Metric.all().map((metric) => ({
      code: metric.code,
      label: metric.label,
      unit: metric.unit,
      comparison: metric.comparison,
    })),
  );
};
