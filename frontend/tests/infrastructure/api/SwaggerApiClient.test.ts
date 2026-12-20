import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../src/infrastructure/api/ApiError';
import { SwaggerApiClient } from '../../../src/infrastructure/api/SwaggerApiClient';

describe('SwaggerApiClient', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('calls GET /metrics with the configured backend URL', async () => {
    const fetcher = vi.fn().mockResolvedValue(jsonResponse([]));
    const client = new SwaggerApiClient('https://api.example/', fetcher);

    await client.getMetrics();

    expect(fetcher).toHaveBeenCalledWith('https://api.example/metrics', {
      method: undefined,
      headers: undefined,
      body: undefined,
    });
  });

  it('encodes the card id and sends the typed review payload', async () => {
    const fetcher = vi.fn().mockResolvedValue(jsonResponse({}));
    const client = new SwaggerApiClient('https://api.example', fetcher);

    await client.reviewCard('card / 1', { measuredValue: 12, forceConformity: false });

    expect(fetcher).toHaveBeenCalledWith('https://api.example/cards/card%20%2F%201/review', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ measuredValue: 12, forceConformity: false }),
    });
  });

  it('adds each tag query parameter when listing cards', async () => {
    const fetcher = vi.fn().mockResolvedValue(jsonResponse([]));
    const client = new SwaggerApiClient('https://api.example', fetcher);

    await client.getCards(['domain', 'back end']);

    expect(fetcher).toHaveBeenCalledWith('https://api.example/cards?tags=domain&tags=back+end', {
      method: undefined,
      headers: undefined,
      body: undefined,
    });
  });

  it('lists cards without a query parameter when no tag is provided', async () => {
    const fetcher = vi.fn().mockResolvedValue(jsonResponse([]));
    const client = new SwaggerApiClient('https://api.example', fetcher);

    await client.getCards();

    expect(fetcher).toHaveBeenCalledWith('https://api.example/cards', {
      method: undefined,
      headers: undefined,
      body: undefined,
    });
  });

  it('uses the default backend URL and global fetch implementation', async () => {
    const fetcher = vi.fn().mockResolvedValue(jsonResponse([]));
    vi.stubEnv('VITE_API_URL', undefined);
    vi.stubGlobal('fetch', fetcher);

    await new SwaggerApiClient().getMetrics();

    expect(fetcher).toHaveBeenCalledWith('http://localhost:8080/metrics', {
      method: undefined,
      headers: undefined,
      body: undefined,
    });
  });

  it('uses VITE_API_URL to reach the backend when it is defined', async () => {
    const fetcher = vi.fn().mockResolvedValue(jsonResponse([]));
    vi.stubEnv('VITE_API_URL', 'https://examiner.example/');

    await new SwaggerApiClient(undefined, fetcher).getMetrics();

    expect(fetcher).toHaveBeenCalledWith('https://examiner.example/metrics', {
      method: undefined,
      headers: undefined,
      body: undefined,
    });
  });

  it('returns the body sent by the backend', async () => {
    const cards = [
      {
        id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
        module: 'src/order/OrderService.ts',
        metric: 'TEST_COVERAGE',
        threshold: 80,
        tags: ['back'],
        level: 'LEVEL_1',
        lastReviewDate: null,
      },
    ];
    const fetcher = vi.fn().mockResolvedValue(jsonResponse(cards));
    const client = new SwaggerApiClient('https://api.example', fetcher);

    await expect(client.getCards()).resolves.toEqual(cards);
  });

  it('starts a review session without a body when no date is given', async () => {
    const fetcher = vi.fn().mockResolvedValue(jsonResponse({ date: '2026-12-16', cards: [] }));
    const client = new SwaggerApiClient('https://api.example', fetcher);

    await client.startReviewSession();

    expect(fetcher).toHaveBeenCalledWith('https://api.example/review-sessions', {
      method: 'POST',
      headers: undefined,
      body: undefined,
    });
  });

  it('encapsulates card creation, session start, and measure evaluation', async () => {
    const fetcher = vi.fn(() => Promise.resolve(jsonResponse({})));
    const client = new SwaggerApiClient('https://api.example', fetcher);

    await client.createCard({
      module: 'src/orders.ts',
      metric: 'TEST_COVERAGE',
      threshold: 80,
      tags: ['back'],
    });
    await client.startReviewSession({ date: '2026-12-16' });
    await client.evaluateMeasure('card-1', { measuredValue: 80 });

    expect(fetcher).toHaveBeenNthCalledWith(1, 'https://api.example/cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        module: 'src/orders.ts',
        metric: 'TEST_COVERAGE',
        threshold: 80,
        tags: ['back'],
      }),
    });
    expect(fetcher).toHaveBeenNthCalledWith(2, 'https://api.example/review-sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: '2026-12-16' }),
    });
    expect(fetcher).toHaveBeenNthCalledWith(3, 'https://api.example/cards/card-1/evaluation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ measuredValue: 80 }),
    });
  });

  it('exposes the API message and status for an error response', async () => {
    const fetcher = vi.fn().mockResolvedValue(jsonResponse({ message: 'Fiche introuvable.' }, 404));
    const client = new SwaggerApiClient('https://api.example', fetcher);

    await expect(client.evaluateMeasure('missing', { measuredValue: 12 })).rejects.toEqual(
      new ApiError('Fiche introuvable.', 404),
    );
  });

  it('uses a safe message when an error response is not in the API format', async () => {
    const fetcher = vi.fn().mockResolvedValue(jsonResponse({ error: 'unexpected' }, 500));
    const client = new SwaggerApiClient('https://api.example', fetcher);

    await expect(client.getMetrics()).rejects.toEqual(
      new ApiError('Une erreur est survenue.', 500),
    );
  });

  it('uses a safe message when an error response has no JSON body', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('Gateway failure', { status: 502 }));
    const client = new SwaggerApiClient('https://api.example', fetcher);

    await expect(client.getMetrics()).rejects.toEqual(
      new ApiError('Une erreur est survenue.', 502),
    );
  });
});

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
