import type { ReviewApiPort } from '../../application/ports/ReviewApiPort';
import type { components } from './swagger.types';
import { ApiError } from './ApiError';

type Metric = components['schemas']['Metric'];
type Card = components['schemas']['Card'];
type CardUserData = components['schemas']['CardUserData'];
type ReviewSessionRequest = components['schemas']['ReviewSessionRequest'];
type ReviewSession = components['schemas']['ReviewSession'];
type MeasureRequest = components['schemas']['MeasureRequest'];
type Evaluation = components['schemas']['Evaluation'];
type ReviewRequest = components['schemas']['ReviewRequest'];
type ReviewOutcome = components['schemas']['ReviewOutcome'];

type Fetcher = (input: string, init?: RequestInit) => Promise<Response>;

const DEFAULT_API_URL = 'http://localhost:8080';
const DEFAULT_ERROR_MESSAGE = 'Une erreur est survenue.';

export class SwaggerApiClient implements ReviewApiPort {
  private readonly baseUrl: string;
  private readonly fetcher: Fetcher;

  public constructor(
    apiUrl = import.meta.env.VITE_API_URL ?? DEFAULT_API_URL,
    fetcher: Fetcher = globalThis.fetch.bind(globalThis),
  ) {
    this.baseUrl = apiUrl.replace(/\/$/, '');
    this.fetcher = fetcher;
  }

  public getMetrics(): Promise<Metric[]> {
    return this.request('/metrics');
  }

  public getCards(tags?: string[]): Promise<Card[]> {
    const query = new URLSearchParams();
    tags?.forEach((tag) => query.append('tags', tag));
    const path = query.size === 0 ? '/cards' : `/cards?${query.toString()}`;

    return this.request(path);
  }

  public createCard(card: CardUserData): Promise<Card> {
    return this.request('/cards', { method: 'POST', body: card });
  }

  public startReviewSession(request?: ReviewSessionRequest): Promise<ReviewSession> {
    return this.request('/review-sessions', { method: 'POST', body: request });
  }

  public evaluateMeasure(cardId: string, measure: MeasureRequest): Promise<Evaluation> {
    return this.request(`/cards/${encodeURIComponent(cardId)}/evaluation`, {
      method: 'POST',
      body: measure,
    });
  }

  public reviewCard(cardId: string, review: ReviewRequest): Promise<ReviewOutcome> {
    return this.request(`/cards/${encodeURIComponent(cardId)}/review`, {
      method: 'PATCH',
      body: review,
    });
  }

  private async request<ResponseBody>(
    path: string,
    options: { readonly method?: 'POST' | 'PATCH'; readonly body?: unknown } = {},
  ): Promise<ResponseBody> {
    const response = await this.fetcher(`${this.baseUrl}${path}`, {
      method: options.method,
      headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });

    if (!response.ok) {
      throw new ApiError(await extractErrorMessage(response), response.status);
    }

    return (await response.json()) as ResponseBody;
  }
}

async function extractErrorMessage(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => undefined);

  if (
    typeof body === 'object' &&
    body !== null &&
    'message' in body &&
    typeof body.message === 'string'
  ) {
    return body.message;
  }

  return DEFAULT_ERROR_MESSAGE;
}
