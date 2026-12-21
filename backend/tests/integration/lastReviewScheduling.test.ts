import type { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { CalendarDate } from '../../src/domain/value-objects/CalendarDate';
import { Metric } from '../../src/domain/value-objects/Metric';
import { createApp } from '../../src/infrastructure/http/app';
import { buildContainer } from '../../src/infrastructure/http/container';
import { FixedClock } from '../doubles/FixedClock';

describe('Review sessions planned from the last review date', () => {
  let app: Express;

  beforeEach(() => {
    Metric.clearRegistry();
    const clock = new FixedClock(CalendarDate.parse('2026-12-21'));
    app = createApp(buildContainer({ clock }));
  });

  async function startSessionOn(date: string): Promise<string[]> {
    const response = await request(app).post('/review-sessions').send({ date });
    expect(response.status).toBe(201);
    return response.body.cards.map((card: { id: string }) => card.id);
  }

  it('should propose a card reviewed at level 2 again two days later, not the next day', async () => {
    const created = await request(app)
      .post('/cards')
      .send({ module: 'src/A.ts', metric: 'TEST_COVERAGE', threshold: 80 });
    const cardId: string = created.body.id;

    expect(await startSessionOn('2026-12-21')).toEqual([cardId]);
    await request(app).patch(`/cards/${cardId}/review`).send({ measuredValue: 90 });

    expect(await startSessionOn('2026-12-22')).toEqual([]);
    expect(await startSessionOn('2026-12-23')).toEqual([cardId]);
  });
});
