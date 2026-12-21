import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ReviewSessionPage } from '../../../src/infrastructure/ui/components/ReviewSessionPage';
import { ApiError } from '../../../src/infrastructure/api/ApiError';
import { COVERAGE_CARD, createFakeReviewApi } from '../../doubles/fakeReviewApi';
import type { ReviewSession } from '../../../src/domain/models';

describe('ReviewSessionPage', () => {
  it('should start the session of the day and list its cards', async () => {
    const api = createFakeReviewApi({
      startReviewSession: vi.fn().mockResolvedValue({ date: '2026-12-21', cards: [COVERAGE_CARD] }),
    });
    render(<ReviewSessionPage api={api} />);

    await userEvent.click(screen.getByRole('button', { name: 'Démarrer la session du jour' }));

    expect(
      await screen.findByRole('heading', { name: 'Session du 2026-12-21' }),
    ).toBeInTheDocument();
    expect(screen.getByText(COVERAGE_CARD.module)).toBeInTheDocument();
    expect(api.startReviewSession).toHaveBeenCalledOnce();
  });

  it('should say when no card is due today', async () => {
    const api = createFakeReviewApi();
    render(<ReviewSessionPage api={api} />);

    await userEvent.click(screen.getByRole('button', { name: 'Démarrer la session du jour' }));

    expect(await screen.findByText('Aucune fiche à revoir aujourd’hui.')).toBeInTheDocument();
  });

  it('should show the server message when the session was already started', async () => {
    const api = createFakeReviewApi({
      startReviewSession: vi
        .fn()
        .mockRejectedValue(
          new ApiError('Une session de revue existe déjà pour le 2026-12-21.', 409),
        ),
    });
    render(<ReviewSessionPage api={api} />);

    await userEvent.click(screen.getByRole('button', { name: 'Démarrer la session du jour' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Une session de revue existe déjà pour le 2026-12-21.',
    );
  });

  it('should start the session only once on a double click', async () => {
    const api = createFakeReviewApi({
      startReviewSession: vi.fn(() => new Promise<ReviewSession>(() => {})),
    });
    render(<ReviewSessionPage api={api} />);
    const button = screen.getByRole('button', { name: 'Démarrer la session du jour' });

    await userEvent.dblClick(button);

    expect(api.startReviewSession).toHaveBeenCalledOnce();
    expect(button).toBeDisabled();
  });
});
