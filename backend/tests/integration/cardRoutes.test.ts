import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { Metric } from '../../src/domain/value-objects/Metric';
import { registerDefaultMetrics } from '../../src/domain/value-objects/registerDefaultMetrics';
import { buildContainer } from '../../src/infrastructure/http/container';
import { createApp } from '../../src/infrastructure/http/app';
import type { Express } from 'express';

describe('Card HTTP Routes (/cards)', () => {
  let app: Express;

  beforeEach(() => {
    Metric.clearRegistry();
    registerDefaultMetrics();
    app = createApp(buildContainer());
  });

  describe('POST /cards', () => {
    it('should return 201 with the created card at LEVEL_1', async () => {
      const response = await request(app)
        .post('/cards')
        .send({
          module: 'src/order/OrderService.ts',
          metric: 'CYCLOMATIC_COMPLEXITY',
          threshold: 10,
          tags: ['back', 'domain'],
        });

      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        id: expect.any(String),
        module: 'src/order/OrderService.ts',
        metric: 'CYCLOMATIC_COMPLEXITY',
        threshold: 10,
        level: 'LEVEL_1',
        tags: ['back', 'domain'],
      });
    });

    describe('GET /cards', () => {
      it('should return 200 with all cards when no tags query is sent', async () => {
        await request(app)
          .post('/cards')
          .send({ module: 'src/A.ts', metric: 'TEST_COVERAGE', threshold: 80, tags: ['tag1'] });
        await request(app)
          .post('/cards')
          .send({ module: 'src/B.ts', metric: 'PARAMETER_COUNT', threshold: 3, tags: ['tag2'] });

        const response = await request(app).get('/cards');

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(2);
      });
    });
  });
});

describe('Card HTTP Routes with demo cards', () => {
  it('should expose the three demo cards on GET /cards', async () => {
    Metric.clearRegistry();
    const app = createApp(buildContainer({ withDemoCards: true }));

    const response = await request(app).get('/cards');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(3);
  });
});
