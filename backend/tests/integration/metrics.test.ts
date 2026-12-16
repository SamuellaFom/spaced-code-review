import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { Metric } from '../../src/domain/value-objects/Metric';
import { createApp } from '../../src/infrastructure/http/app';

describe('GET /metrics', () => {
  beforeEach(() => Metric.clearRegistry());

  it('returns the five metrics defined by the Swagger contract', async () => {
    const response = await request(createApp()).get('/metrics');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      { code: 'TEST_COVERAGE', label: 'Couverture de test', unit: '%', comparison: 'AT_LEAST' },
      { code: 'CYCLOMATIC_COMPLEXITY', label: 'Complexité cyclomatique maximale', unit: '', comparison: 'AT_MOST' },
      { code: 'FUNCTION_LENGTH', label: 'Longueur maximale d’une fonction', unit: 'lignes', comparison: 'AT_MOST' },
      { code: 'PARAMETER_COUNT', label: 'Nombre maximal de paramètres', unit: '', comparison: 'AT_MOST' },
      { code: 'DUPLICATION_RATE', label: 'Taux de duplication', unit: '%', comparison: 'AT_MOST' },
    ]);
  });
});
