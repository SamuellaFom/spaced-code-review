import express, { type Express, type Request, type Response } from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { expectToMatchSwagger } from './swaggerContract';

const CARD_ID = '3fa85f64-5717-4562-b3fc-2c963f66afa6';
const VALID_CARD = {
  id: CARD_ID,
  module: 'src/order/OrderService.ts',
  metric: 'CYCLOMATIC_COMPLEXITY',
  threshold: 10,
  level: 'LEVEL_1',
  tags: ['back'],
  lastReviewDate: null,
};

describe('expectToMatchSwagger', () => {
  it('accepts a response that respects the contract', async () => {
    const app = appResponding('get', '/metrics', 200, [
      {
        code: 'TEST_COVERAGE',
        label: 'Couverture de tests',
        unit: '%',
        comparison: 'AT_LEAST',
      },
    ]);

    expectToMatchSwagger(await request(app).get('/metrics'));
  });

  it('accepts a nullable field set to null and ignores the query string', async () => {
    const app = appResponding('get', '/cards', 200, [VALID_CARD]);

    expectToMatchSwagger(await request(app).get('/cards?tags=back&tags=front'));
  });

  it('accepts a documented status without body schema', async () => {
    const app = appResponding('post', '/cards/:cardId/evaluation', 404, undefined);

    expectToMatchSwagger(await request(app).post(`/cards/${CARD_ID}/evaluation`));
  });

  it('accepts the Swagger error format', async () => {
    const app = appResponding('post', '/review-sessions', 409, { message: 'Déjà démarrée.' });

    expectToMatchSwagger(await request(app).post('/review-sessions'));
  });

  it.each([
    ['an unknown enum value', { ...VALID_CARD, level: 'LEVEL_7' }, 'level'],
    ['a missing required field', { ...VALID_CARD, module: undefined }, 'module'],
    ['a non-uuid id', { ...VALID_CARD, id: 'card-1' }, 'id'],
    ['an invalid date', { ...VALID_CARD, lastReviewDate: '16/12/2026' }, 'lastReviewDate'],
    [
      'a date that does not exist',
      { ...VALID_CARD, lastReviewDate: '2026-02-30' },
      'lastReviewDate',
    ],
    ['a threshold that is not > 0', { ...VALID_CARD, threshold: 0 }, 'threshold'],
    ['a wrongly named field', { ...VALID_CARD, metric: undefined, metricCode: 'X' }, 'metric'],
  ])('rejects a body with %s', async (_case, body, field) => {
    const app = appResponding('post', '/cards', 201, body);

    const response = await request(app).post('/cards');

    expect(() => expectToMatchSwagger(response)).toThrow(field);
  });

  it('rejects an undocumented status code', async () => {
    const app = appResponding('post', '/cards', 500, { message: 'Erreur.' });

    const response = await request(app).post('/cards');

    expect(() => expectToMatchSwagger(response)).toThrow(
      'POST /cards : statut HTTP 500 non documenté dans le Swagger (documentés : 201, 400).',
    );
  });

  it('rejects a route that is not in the contract', async () => {
    const app = appResponding('get', '/health', 200, { status: 'OK' });

    const response = await request(app).get('/health');

    expect(() => expectToMatchSwagger(response)).toThrow(
      'GET /health ne figure pas dans le Swagger.',
    );
  });

  it('rejects a method that is not documented for a known path', async () => {
    const app = appResponding('delete', '/cards', 200, []);

    const response = await request(app).delete('/cards');

    expect(() => expectToMatchSwagger(response)).toThrow(
      'DELETE /cards ne figure pas dans le Swagger.',
    );
  });

  it('rejects a non-JSON body where the contract expects JSON', async () => {
    const app = express();
    app.post('/cards', (_request: Request, response: Response) => {
      response.status(400).type('text/html').send('<p>Bad Request</p>');
    });

    const response = await request(app).post('/cards');

    expect(() => expectToMatchSwagger(response)).toThrow('le Swagger attend application/json');
  });

  it('rejects a JSON media type other than application/json, even with a valid body', async () => {
    const app = express();
    app.get('/cards', (_request: Request, response: Response) => {
      response
        .status(200)
        .type('application/json-patch+json')
        .send(JSON.stringify([VALID_CARD]));
    });

    const response = await request(app).get('/cards');

    expect(() => expectToMatchSwagger(response)).toThrow('le Swagger attend application/json');
  });
});

function appResponding(
  method: 'get' | 'post' | 'delete',
  path: string,
  status: number,
  body: unknown,
): Express {
  const app = express();
  app[method](path, (_request: Request, response: Response) => {
    if (body === undefined) {
      response.sendStatus(status);
    } else {
      response.status(status).json(body);
    }
  });
  return app;
}
