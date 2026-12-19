import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { buildContainer } from '../../src/infrastructure/http/container';
import request from 'supertest';
import { describe, expect, it, beforeEach } from 'vitest';
import {
  DomainError,
  ReviewCardNotFoundError,
  ReviewSessionAlreadyStartedError,
} from '../../src/domain/errors/DomainError';
import { createApp } from '../../src/infrastructure/http/app';
import { errorHandler } from '../../src/infrastructure/http/middlewares/errorHandler';

describe('error handler HTTP integration', () => {

  let app: Express;

  beforeEach(() => {
    app = createApp(buildContainer());
  });

  it('keeps the health endpoint available', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'OK' });
  });

  it.each([
    ['/domain-error', new DomainError('Le champ module est obligatoire.'), 400],
    ['/not-found', new ReviewCardNotFoundError('card-1'), 404],
    ['/conflict', new ReviewSessionAlreadyStartedError('2026-12-16'), 409],
  ])('returns Swagger error format for %s', async (path, error, status) => {
    const app = appThrowing(error);

    const response = await request(app).get(path);

    expect(response.status).toBe(status);
    expect(response.body).toEqual({ message: error.message });
  });

  it('returns 400 when the request body contains malformed JSON', async () => {
    const response = await request(app)
      .post('/health')
      .set('Content-Type', 'application/json')
      .send('{ not valid JSON');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: 'Le corps de la requête doit être un JSON valide.' });
  });

  it('returns 413 when the JSON body exceeds the parser limit', async () => {
    const response = await request(app)
      .post('/health')
      .set('Content-Type', 'application/json')
      .send({ content: 'a'.repeat(102_400) });

    expect(response.status).toBe(413);
    expect(response.body).toEqual({ message: 'Le corps de la requête est trop volumineux.' });
  });

  it('returns 415 when the JSON body declares an unsupported charset', async () => {
    const response = await request(app)
      .post('/health')
      .set('Content-Type', 'application/json; charset=unsupported')
      .send('{}');

    expect(response.status).toBe(415);
    expect(response.body).toEqual({
      message: 'Le jeu de caractères de la requête n’est pas pris en charge.',
    });
  });

  it('returns 415 when the request body declares an unsupported content encoding', async () => {
    const response = await request(app)
      .post('/health')
      .set('Content-Type', 'application/json')
      .set('Content-Encoding', 'compress')
      .send('{}');

    expect(response.status).toBe(415);
    expect(response.body).toEqual({
      message: 'L’encodage de la requête n’est pas pris en charge.',
    });
  });
});

function appThrowing(error: Error): Express {
  const app = express();
  app.get(/.*/, (_request: Request, _response: Response, next: NextFunction) => next(error));
  app.use(errorHandler);
  return app;
}
