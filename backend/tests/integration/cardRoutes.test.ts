import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { Metric } from '../../src/domain/value-objects/Metric';
import { registerDefaultMetrics } from '../../src/domain/value-objects/registerDefaultMetrics';
import { buildContainer } from '../../src/infrastructure/http/container';
import { createApp } from '../../src/infrastructure/http/app';
import type { Express } from 'express';
import { expectToMatchSwagger } from '../support/swaggerContract';

describe('Card HTTP Routes (/cards)', () => {
  let app: Express;

  beforeEach(() => {
    Metric.clearRegistry();
    registerDefaultMetrics();
    app = createApp(buildContainer());
  });

  function postCard(body: object) {
    return request(app).post('/cards').send(body);
  }

  describe('POST /cards', () => {
    it('should return 201 with the created card at LEVEL_1', async () => {
      const response = await postCard({
        module: 'src/order/OrderService.ts',
        metric: 'CYCLOMATIC_COMPLEXITY',
        threshold: 10,
        tags: ['back', 'domain'],
      });

      expect(response.status).toBe(201);
      expectToMatchSwagger(response);
      expect(response.body).toMatchObject({
        id: expect.any(String),
        module: 'src/order/OrderService.ts',
        metric: 'CYCLOMATIC_COMPLEXITY',
        threshold: 10,
        level: 'LEVEL_1',
        tags: ['back', 'domain'],
      });
    });

    it('should return 400 with a message when the metric is unknown', async () => {
      const response = await postCard({ module: 'src/A.ts', metric: 'UNKNOWN', threshold: 10 });

      expect(response.status).toBe(400);
      expectToMatchSwagger(response);
      expect(response.body).toEqual({ message: expect.any(String) });
    });

    it('should return 400 with a message when the module is blank', async () => {
      const response = await postCard({ module: '   ', metric: 'TEST_COVERAGE', threshold: 80 });

      expect(response.status).toBe(400);
      expectToMatchSwagger(response);
      expect(response.body).toEqual({ message: expect.any(String) });
    });

    it('should return 400 with a message when the threshold is not positive', async () => {
      const response = await postCard({
        module: 'src/A.ts',
        metric: 'TEST_COVERAGE',
        threshold: 0,
      });

      expect(response.status).toBe(400);
      expectToMatchSwagger(response);
      expect(response.body).toEqual({ message: expect.any(String) });
    });

    it('should return 400 with a message when the module is missing', async () => {
      const response = await postCard({ metric: 'TEST_COVERAGE', threshold: 80 });

      expect(response.status).toBe(400);
      expectToMatchSwagger(response);
      expect(response.body).toEqual({ message: expect.any(String) });
    });

    it('should return 400 with a message when the threshold is not a number', async () => {
      const response = await postCard({
        module: 'src/A.ts',
        metric: 'TEST_COVERAGE',
        threshold: '80',
      });

      expect(response.status).toBe(400);
      expectToMatchSwagger(response);
      expect(response.body).toEqual({ message: expect.any(String) });
    });

    it('should return 400 with a message when tags is a string instead of a list', async () => {
      const response = await postCard({
        module: 'src/A.ts',
        metric: 'TEST_COVERAGE',
        threshold: 80,
        tags: 'x',
      });

      expect(response.status).toBe(400);
      expectToMatchSwagger(response);
      expect(response.body).toEqual({ message: expect.any(String) });
    });

    it('should return 400 with a message when tags contains non-string values', async () => {
      const response = await postCard({
        module: 'src/A.ts',
        metric: 'TEST_COVERAGE',
        threshold: 80,
        tags: [1, 2],
      });

      expect(response.status).toBe(400);
      expectToMatchSwagger(response);
      expect(response.body).toEqual({ message: expect.any(String) });
    });

    it('should return 400 with a message when the body is empty', async () => {
      const response = await postCard({});

      expect(response.status).toBe(400);
      expectToMatchSwagger(response);
      expect(response.body).toEqual({ message: expect.any(String) });
    });

    it('should return 400 with a message when the JSON is malformed', async () => {
      const response = await request(app)
        .post('/cards')
        .set('Content-Type', 'application/json')
        .send('{ not valid JSON');

      expect(response.status).toBe(400);
      expectToMatchSwagger(response);
      expect(response.body).toEqual({ message: expect.any(String) });
    });
  });

  describe('GET /cards', () => {
    beforeEach(async () => {
      await postCard({
        module: 'src/A.ts',
        metric: 'TEST_COVERAGE',
        threshold: 80,
        tags: ['front'],
      });
      await postCard({
        module: 'src/B.ts',
        metric: 'PARAMETER_COUNT',
        threshold: 3,
        tags: ['back'],
      });
      await postCard({
        module: 'src/C.ts',
        metric: 'FUNCTION_LENGTH',
        threshold: 30,
        tags: ['infra'],
      });
    });

    const modulesOf = (response: request.Response): string[] =>
      response.body.map((card: { module: string }) => card.module).sort();

    it('should return 200 with all cards when no tags query is sent', async () => {
      const response = await request(app).get('/cards');

      expect(response.status).toBe(200);
      expectToMatchSwagger(response);
      expect(modulesOf(response)).toEqual(['src/A.ts', 'src/B.ts', 'src/C.ts']);
    });

    it('should filter cards with a single tag', async () => {
      const response = await request(app).get('/cards?tags=back');

      expect(response.status).toBe(200);
      expectToMatchSwagger(response);
      expect(modulesOf(response)).toEqual(['src/B.ts']);
    });

    it('should return the cards having at least one of several tags', async () => {
      const response = await request(app).get('/cards?tags=front&tags=back');

      expect(response.status).toBe(200);
      expectToMatchSwagger(response);
      expect(modulesOf(response)).toEqual(['src/A.ts', 'src/B.ts']);
    });

    it('should return an empty list when no card has the requested tag', async () => {
      const response = await request(app).get('/cards?tags=unknown');

      expect(response.status).toBe(200);
      expectToMatchSwagger(response);
      expect(response.body).toEqual([]);
    });

    it('should ignore a blank tags query and return all cards', async () => {
      const response = await request(app).get('/cards?tags=');

      expect(response.status).toBe(200);
      expectToMatchSwagger(response);
      expect(response.body).toHaveLength(3);
    });
  });
});

describe('Card HTTP Routes with demo cards', () => {
  it('should expose the three demo cards on GET /cards', async () => {
    Metric.clearRegistry();
    const app = createApp(buildContainer({ withDemoCards: true }));

    const response = await request(app).get('/cards');

    expect(response.status).toBe(200);
    expectToMatchSwagger(response);
    expect(response.body).toHaveLength(3);
  });
});
