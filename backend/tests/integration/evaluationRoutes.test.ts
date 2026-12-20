import type { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { Metric } from '../../src/domain/value-objects/Metric';
import { registerDefaultMetrics } from '../../src/domain/value-objects/registerDefaultMetrics';
import { createApp } from '../../src/infrastructure/http/app';
import { buildContainer } from '../../src/infrastructure/http/container';
import { expectToMatchSwagger } from '../support/swaggerContract';

describe('POST /cards/{cardId}/evaluation', () => {
  let app: Express;
  let cardId: string;

  beforeEach(async () => {
    Metric.clearRegistry();
    registerDefaultMetrics();
    app = createApp(buildContainer());

    const created = await request(app).post('/cards').send({
      module: 'src/order/OrderService.ts',
      metric: 'CYCLOMATIC_COMPLEXITY',
      threshold: 10,
    });
    cardId = created.body.id;
  });

  function evaluate(id: string, body: unknown) {
    return request(app)
      .post(`/cards/${id}/evaluation`)
      .send(body as object);
  }

  it('returns 200 with a conform evaluation', async () => {
    const response = await evaluate(cardId, { measuredValue: 8 });

    expect(response.status).toBe(200);
    expectToMatchSwagger(response);
    expect(response.body).toEqual({
      measuredValue: 8,
      threshold: 10,
      comparison: 'AT_MOST',
      deviationRate: 0,
      conformity: 'CONFORM',
    });
  });

  it('accepts a measure of zero', async () => {
    const response = await evaluate(cardId, { measuredValue: 0 });

    expect(response.status).toBe(200);
    expectToMatchSwagger(response);
    expect(response.body.measuredValue).toBe(0);
  });

  it('returns the deviation rate as a fraction', async () => {
    const response = await evaluate(cardId, { measuredValue: 12 });

    expect(response.status).toBe(200);
    expectToMatchSwagger(response);
    expect(response.body.conformity).toBe('MINOR_DEVIATION');
    expect(response.body.deviationRate).toBeCloseTo(0.2);
  });

  it('does not change the card', async () => {
    await evaluate(cardId, { measuredValue: 30 });

    const cards = await request(app).get('/cards');
    expect(cards.body).toEqual([
      expect.objectContaining({ id: cardId, level: 'LEVEL_1', lastReviewDate: null }),
    ]);
  });

  it('returns 404 with a message when the card does not exist', async () => {
    const response = await evaluate('3fa85f64-5717-4562-b3fc-2c963f66afa6', { measuredValue: 8 });

    expect(response.status).toBe(404);
    expectToMatchSwagger(response);
    expect(response.body).toEqual({ message: expect.any(String) });
  });

  it.each([
    ['a negative measure', { measuredValue: -1 }],
    ['a missing measure', {}],
    ['a measure that is not a number', { measuredValue: '12' }],
  ])('returns 400 with a message for %s', async (_case, body) => {
    const response = await evaluate(cardId, body);

    expect(response.status).toBe(400);
    expectToMatchSwagger(response);
    expect(response.body).toEqual({ message: expect.any(String) });
  });

  it('returns 400 when the request has no body', async () => {
    const response = await request(app).post(`/cards/${cardId}/evaluation`);

    expect(response.status).toBe(400);
    expectToMatchSwagger(response);
  });
});
