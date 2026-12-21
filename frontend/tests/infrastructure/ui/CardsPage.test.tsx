import '@testing-library/jest-dom/vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Card } from '../../../src/domain/models';
import { CardsPage } from '../../../src/infrastructure/ui/components/CardsPage';
import { COVERAGE_CARD, createFakeReviewApi } from '../../doubles/fakeReviewApi';
import { ALL_METRICS, COVERAGE_METRIC } from '../../doubles/metricFixtures';

const backCard: Card = { ...COVERAGE_CARD, id: 'back-1', module: 'src/back/a.ts', tags: ['back'] };
const frontCard: Card = {
  ...COVERAGE_CARD,
  id: 'front-1',
  module: 'src/front/b.ts',
  tags: ['front'],
};

function apiWith(cards: Card[]) {
  return createFakeReviewApi({
    getMetrics: vi.fn().mockResolvedValue(ALL_METRICS),
    getCards: vi.fn(async (tags?: string[]) =>
      tags ? cards.filter((card) => card.tags?.some((tag) => tags.includes(tag))) : cards,
    ),
  });
}

async function filterBy(text: string): Promise<void> {
  await userEvent.clear(screen.getByLabelText('Filtrer par tags'));
  await userEvent.type(screen.getByLabelText('Filtrer par tags'), text);
  await userEvent.click(screen.getByRole('button', { name: 'Filtrer' }));
}

async function fillAndSubmitForm(module: string, threshold: string): Promise<void> {
  await screen.findByRole('option', { name: COVERAGE_METRIC.label });
  await userEvent.type(screen.getByLabelText('Module'), module);
  await userEvent.type(screen.getByLabelText('Seuil'), threshold);
  await userEvent.click(screen.getByRole('button', { name: 'Créer la fiche' }));
}

describe('CardsPage', () => {
  it('should list every card and load the metrics of the form', async () => {
    const api = apiWith([backCard, frontCard]);
    render(<CardsPage api={api} />);

    expect(await screen.findByText(backCard.module)).toBeInTheDocument();
    expect(screen.getByText(frontCard.module)).toBeInTheDocument();
    expect(api.getCards).toHaveBeenCalledWith(undefined);
    expect(await screen.findByRole('option', { name: COVERAGE_METRIC.label })).toBeInTheDocument();
  });

  it('should say when there is no card yet', async () => {
    render(<CardsPage api={apiWith([])} />);

    expect(await screen.findByText('Aucune fiche pour le moment.')).toBeInTheDocument();
  });

  it('should ask the back for the cards having the typed tags', async () => {
    const api = apiWith([backCard, frontCard]);
    render(<CardsPage api={api} />);
    await screen.findByText(backCard.module);

    await filterBy('back, domain');

    await waitFor(() => expect(screen.queryByText(frontCard.module)).not.toBeInTheDocument());
    expect(api.getCards).toHaveBeenLastCalledWith(['back', 'domain']);
    expect(screen.getByText(backCard.module)).toBeInTheDocument();
  });

  it('should say when no card has the tags, then show everything again once the filter is cleared', async () => {
    const api = apiWith([backCard]);
    render(<CardsPage api={api} />);
    await screen.findByText(backCard.module);

    await filterBy('unknown');
    expect(await screen.findByText('Aucune fiche avec ces tags.')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Effacer' }));
    expect(await screen.findByText(backCard.module)).toBeInTheDocument();
    expect(api.getCards).toHaveBeenLastCalledWith(undefined);
  });

  it('should create a card and refresh the list by itself', async () => {
    const cards: Card[] = [];
    const api = apiWith(cards);
    vi.mocked(api.createCard).mockImplementation(async (newCard) => {
      const created: Card = { ...COVERAGE_CARD, ...newCard, id: 'new-1', level: 'LEVEL_1' };
      cards.push(created);
      return created;
    });
    render(<CardsPage api={api} />);
    await screen.findByText('Aucune fiche pour le moment.');

    await fillAndSubmitForm('src/new/Module.ts', '75');

    expect(api.createCard).toHaveBeenCalledWith({
      module: 'src/new/Module.ts',
      metric: 'TEST_COVERAGE',
      threshold: 75,
      tags: [],
    });
    expect(await screen.findByRole('cell', { name: 'src/new/Module.ts' })).toBeInTheDocument();
    expect(api.getCards).toHaveBeenCalledTimes(2);
  });

  it('should keep the active filter when the list is refreshed', async () => {
    const api = apiWith([backCard]);
    vi.mocked(api.createCard).mockResolvedValue(backCard);
    render(<CardsPage api={api} />);
    await screen.findByText(backCard.module);
    await filterBy('back');

    await fillAndSubmitForm('src/other.ts', '60');

    await waitFor(() => expect(api.getCards).toHaveBeenCalledTimes(3));
    expect(api.getCards).toHaveBeenLastCalledWith(['back']);
  });

  it('should show the server message and not reload when the creation is refused', async () => {
    const api = apiWith([]);
    vi.mocked(api.createCard).mockRejectedValue(new Error('Le seuil est invalide.'));
    render(<CardsPage api={api} />);
    await screen.findByText('Aucune fiche pour le moment.');

    await fillAndSubmitForm('src/a.ts', '80');

    expect(await screen.findByRole('alert')).toHaveTextContent('Le seuil est invalide.');
    expect(api.getCards).toHaveBeenCalledTimes(1);
  });

  it('should show an error when the cards cannot be loaded', async () => {
    const api = apiWith([]);
    vi.mocked(api.getCards).mockRejectedValue(new Error('Serveur indisponible.'));
    render(<CardsPage api={api} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Serveur indisponible.');
  });

  it('should show an error, and block the form, when the metrics cannot be loaded', async () => {
    const api = apiWith([]);
    vi.mocked(api.getMetrics).mockRejectedValue(new Error('Métriques indisponibles.'));
    render(<CardsPage api={api} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Métriques indisponibles.');
    expect(screen.getByRole('button', { name: 'Créer la fiche' })).toBeDisabled();
  });
});
