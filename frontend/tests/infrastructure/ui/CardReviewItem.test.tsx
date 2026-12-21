import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CardReviewItem } from '../../../src/infrastructure/ui/components/CardReviewItem';
import { ApiError } from '../../../src/infrastructure/api/ApiError';
import { COVERAGE_CARD, createFakeReviewApi } from '../../doubles/fakeReviewApi';
import type { ReviewOutcome } from '../../../src/domain/models';

async function typeMeasure(value: string): Promise<void> {
  await userEvent.type(screen.getByLabelText('Mesure'), value);
}

describe('CardReviewItem', () => {
  it('should show the card, its threshold and its level', () => {
    render(<CardReviewItem card={COVERAGE_CARD} api={createFakeReviewApi()} />);

    expect(screen.getByText(COVERAGE_CARD.module)).toBeInTheDocument();
    expect(screen.getByText('TEST_COVERAGE · seuil 80 · Niveau 1')).toBeInTheDocument();
  });

  it('should preview the deviation of a measure without reviewing the card', async () => {
    const api = createFakeReviewApi();
    render(<CardReviewItem card={COVERAGE_CARD} api={api} />);

    await typeMeasure('70');
    await userEvent.click(screen.getByRole('button', { name: 'Prévisualiser l’écart' }));

    expect(await screen.findByText('Écart mineur · 12,5 %')).toBeInTheDocument();
    expect(api.evaluateMeasure).toHaveBeenCalledWith('card-1', { measuredValue: 70 });
    expect(api.reviewCard).not.toHaveBeenCalled();
  });

  it('should hide the preview once the measure changes', async () => {
    render(<CardReviewItem card={COVERAGE_CARD} api={createFakeReviewApi()} />);
    await typeMeasure('70');
    await userEvent.click(screen.getByRole('button', { name: 'Prévisualiser l’écart' }));
    expect(await screen.findByText('Écart mineur · 12,5 %')).toBeInTheDocument();

    await typeMeasure('5');

    expect(screen.queryByText('Écart mineur · 12,5 %')).not.toBeInTheDocument();
  });

  it('should keep the buttons disabled until a measure is entered', () => {
    render(<CardReviewItem card={COVERAGE_CARD} api={createFakeReviewApi()} />);

    expect(screen.getByRole('button', { name: 'Prévisualiser l’écart' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Valider la revue' })).toBeDisabled();
  });

  it('should review the card with the waiver and show the new level', async () => {
    const api = createFakeReviewApi();
    render(<CardReviewItem card={COVERAGE_CARD} api={api} />);

    await typeMeasure('70');
    await userEvent.click(screen.getByLabelText('Forcer la conformité (dérogation)'));
    await userEvent.click(screen.getByRole('button', { name: 'Valider la revue' }));

    expect(
      await screen.findByText('Revue enregistrée : Niveau 1 → Niveau 2 (dérogation)'),
    ).toBeInTheDocument();
    expect(api.reviewCard).toHaveBeenCalledWith('card-1', {
      measuredValue: 70,
      forceConformity: true,
    });
    expect(screen.queryByRole('button', { name: 'Valider la revue' })).not.toBeInTheDocument();
  });

  it('should show the server message when the review is refused', async () => {
    const api = createFakeReviewApi({
      reviewCard: vi.fn().mockRejectedValue(new ApiError('La fiche a déjà été revue.', 400)),
    });
    render(<CardReviewItem card={COVERAGE_CARD} api={api} />);

    await typeMeasure('70');
    await userEvent.click(screen.getByRole('button', { name: 'Valider la revue' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('La fiche a déjà été revue.');
  });

  it('should send the review only once on a double click', async () => {
    const api = createFakeReviewApi({
      reviewCard: vi.fn(() => new Promise<ReviewOutcome>(() => {})),
    });
    render(<CardReviewItem card={COVERAGE_CARD} api={api} />);
    await typeMeasure('70');
    const button = screen.getByRole('button', { name: 'Valider la revue' });

    await userEvent.dblClick(button);

    expect(api.reviewCard).toHaveBeenCalledOnce();
    expect(button).toBeDisabled();
  });
});
