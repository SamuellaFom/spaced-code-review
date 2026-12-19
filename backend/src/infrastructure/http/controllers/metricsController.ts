import type { RequestHandler } from 'express';
import { DEFAULT_METRICS } from '../../../domain/value-objects/registerDefaultMetrics';

export const getMetrics: RequestHandler = (_request, response) => {
  response
    .status(200)
    .json(
      DEFAULT_METRICS.map(({ code, label, unit, comparison }) => ({
        code,
        label,
        unit,
        comparison,
      })),
    );
};
