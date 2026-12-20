import type { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { CalendarDate } from '../../src/domain/value-objects/CalendarDate';
import { Metric } from '../../src/domain/value-objects/Metric';
import { createApp } from '../../src/infrastructure/http/app';
import { buildContainer } from '../../src/infrastructure/http/container';
import { FixedClock } from '../doubles/FixedClock';
import { expectToMatchSwagger } from '../support/swaggerContract';

describe('POST /review-sessions', () => {
  let app: Express;

  beforeEach(() => {
    Metric.clearRegistry();
    const clock = new FixedClock(CalendarDate.parse('2026-12-21'));
    app = createApp(buildContainer({ clock }));
  });

  function startSession(body?: object) {
    const call = request(app).post('/review-sessions');
    return body === undefined ? call : call.send(body);
  }

  it('should return 201 with the date of the day and the cards to review', async () => {
    const created = await request(app)
      .post('/cards')
      .send({ module: 'src/A.ts', metric: 'TEST_COVERAGE', threshold: 80 });

    const response = await startSession();

    expect(response.status).toBe(201);
    expectToMatchSwagger(response);
    expect(response.body.date).toBe('2026-12-21');
    expect(response.body.cards).toEqual([created.body]);
  });

  it('should return 201 with an empty list when no card is due', async () => {
    const response = await startSession();

    expect(response.status).toBe(201);
    expectToMatchSwagger(response);
    expect(response.body).toEqual({ date: '2026-12-21', cards: [] });
  });

  it('should start the session at the date given in the body', async () => {
    const response = await startSession({ date: '2026-12-22' });

    expect(response.status).toBe(201);
    expectToMatchSwagger(response);
    expect(response.body.date).toBe('2026-12-22');
  });

  it('should return 409 when a session already exists for that date', async () => {
    await startSession();

    const response = await startSession();

    expect(response.status).toBe(409);
    expectToMatchSwagger(response);
    expect(response.body).toEqual({ message: expect.any(String) });
  });

  it('should return 400 when the date does not exist', async () => {
    const response = await startSession({ date: '2026-13-45' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: expect.any(String) });
  });

  it('should return 400 when the date is not a string', async () => {
    const response = await startSession({ date: 20261221 });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: expect.any(String) });
  });

  it('should return 400 when the date is before the last session', async () => {
    await startSession({ date: '2026-12-22' });

    const response = await startSession({ date: '2026-12-21' });

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('postérieure à la dernière session');
  });

  it('should return 400 when the body is a JSON array', async () => {
    const response = await startSession([]);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: expect.any(String) });
  });
});
