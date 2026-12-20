import type { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { CalendarDate } from '../../src/domain/value-objects/CalendarDate';
import { Metric } from '../../src/domain/value-objects/Metric';
import { createApp } from '../../src/infrastructure/http/app';
import { buildContainer } from '../../src/infrastructure/http/container';
import { FixedClock } from '../doubles/FixedClock';
import { expectToMatchSwagger } from '../support/swaggerContract';

const UNKNOWN_ID = '3fa85f64-5717-4562-b3fc-2c963f66afa6';

describe('PATCH /cards/{cardId}/review', () => {
  let app: Express;
  let cardId: string;

  beforeEach(async () => {
    Metric.clearRegistry();
    app = createApp(buildContainer({ clock: new FixedClock(CalendarDate.parse('2026-12-21')) }));
    cardId = await createCard();
  });

  async function createCard(): Promise<string> {
    const created = await request(app)
      .post('/cards')
      .send({ module: 'src/A.ts', metric: 'CYCLOMATIC_COMPLEXITY', threshold: 10 });
    return created.body.id;
  }

  const startSession = () => request(app).post('/review-sessions');
  const review = (id: string, body: object) => request(app).patch(`/cards/${id}/review`).send(body);

  it('reviews a card of the session and returns the outcome', async () => {
    await startSession();

    const response = await review(cardId, { measuredValue: 8 });

    expect(response.status).toBe(200);
    expectToMatchSwagger(response);
    expect(response.body).toEqual({
      card: {
        id: cardId,
        module: 'src/A.ts',
        metric: 'CYCLOMATIC_COMPLEXITY',
        threshold: 10,
        tags: [],
        level: 'LEVEL_2',
        lastReviewDate: '2026-12-21',
      },
      evaluation: {
        measuredValue: 8,
        threshold: 10,
        comparison: 'AT_MOST',
        deviationRate: 0,
        conformity: 'CONFORM',
      },
      previousLevel: 'LEVEL_1',
      waived: false,
    });

    const cards = await request(app).get('/cards');
    expect(cards.body).toEqual([response.body.card]);
  });

  it('accepts a measure of zero', async () => {
    await startSession();

    const response = await review(cardId, { measuredValue: 0 });

    expect(response.status).toBe(200);
    expectToMatchSwagger(response);
    expect(response.body.evaluation.measuredValue).toBe(0);
  });

  it('promotes the card and reports the waiver when conformity is forced', async () => {
    await startSession();

    const response = await review(cardId, { measuredValue: 30, forceConformity: true });

    expect(response.status).toBe(200);
    expectToMatchSwagger(response);
    expect(response.body).toMatchObject({
      card: { level: 'LEVEL_2' },
      evaluation: { conformity: 'MAJOR_DEVIATION' },
      waived: true,
    });
  });

  it('reviews a card of a session started at a simulated date', async () => {
    await request(app).post('/review-sessions').send({ date: '2026-12-25' });

    const response = await review(cardId, { measuredValue: 8 });

    expect(response.status).toBe(200);
    expectToMatchSwagger(response);
    expect(response.body.card.lastReviewDate).toBe('2026-12-25');
  });

  it('returns 404 when the card does not exist', async () => {
    const response = await review(UNKNOWN_ID, { measuredValue: 8 });

    expect(response.status).toBe(404);
    expectToMatchSwagger(response);
    expect(response.body).toEqual({ message: expect.any(String) });
  });

  it('returns 400 with an explicit message when no session was started', async () => {
    const response = await review(cardId, { measuredValue: 8 });

    expect(response.status).toBe(400);
    expectToMatchSwagger(response);
    expect(response.body.message).toBe("Aucune session de revue n'a été démarrée.");
  });

  it('returns 400 when the card was created after the session started', async () => {
    await startSession();
    const lateCardId = await createCard();

    const response = await review(lateCardId, { measuredValue: 8 });

    expect(response.status).toBe(400);
    expectToMatchSwagger(response);
  });

  it('returns 400 when the card was already reviewed in the session', async () => {
    await startSession();
    await review(cardId, { measuredValue: 8 });

    const response = await review(cardId, { measuredValue: 8 });

    expect(response.status).toBe(400);
    expectToMatchSwagger(response);
  });

  it.each([
    ['a negative measure', { measuredValue: -1 }],
    ['a missing measure', {}],
    ['a measure that is not a number', { measuredValue: '8' }],
    ['a waiver that is not a boolean', { measuredValue: 8, forceConformity: 'false' }],
  ])('returns 400 for %s', async (_case, body) => {
    await startSession();

    const response = await review(cardId, body);

    expect(response.status).toBe(400);
    expectToMatchSwagger(response);
  });

  it('returns 400 when the request has no body', async () => {
    await startSession();

    const response = await request(app).patch(`/cards/${cardId}/review`);

    expect(response.status).toBe(400);
    expectToMatchSwagger(response);
  });
});
