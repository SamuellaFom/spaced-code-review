import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { Metric } from '../../src/domain/value-objects/Metric';
import { buildContainer } from '../../src/infrastructure/http/container';
import { createApp } from '../../src/infrastructure/http/app';
import type { Express } from 'express';
import { expectToMatchSwagger } from '../support/swaggerContract';

const EXPECTED_METRICS = [
  { code: 'TEST_COVERAGE', label: 'Couverture de test', unit: '%', comparison: 'AT_LEAST' },
  {
    code: 'CYCLOMATIC_COMPLEXITY',
    label: 'Complexité cyclomatique maximale',
    unit: '',
    comparison: 'AT_MOST',
  },
  {
    code: 'FUNCTION_LENGTH',
    label: 'Longueur maximale d’une fonction',
    unit: 'lignes',
    comparison: 'AT_MOST',
  },
  {
    code: 'PARAMETER_COUNT',
    label: 'Nombre maximal de paramètres',
    unit: '',
    comparison: 'AT_MOST',
  },
  { code: 'DUPLICATION_RATE', label: 'Taux de duplication', unit: '%', comparison: 'AT_MOST' },
];

describe('Metric HTTP Routes (/metrics)', () => {
  let app: Express;

  beforeEach(() => {
    Metric.clearRegistry();
    app = createApp(buildContainer());
  });

  it('returns the five metrics defined by the Swagger contract', async () => {
    const response = await request(app).get('/metrics');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(EXPECTED_METRICS);
    expectToMatchSwagger(response);
  });

  it('does not expose custom metrics added to the registry', async () => {
    Metric.register({ code: 'CUSTOM', label: 'Perso', unit: '', comparison: 'AT_MOST' });

    const response = await request(app).get('/metrics');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(EXPECTED_METRICS);
    expectToMatchSwagger(response);
  });
});
