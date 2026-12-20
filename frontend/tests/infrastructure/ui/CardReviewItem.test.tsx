import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CardReviewItem } from '../../../src/infrastructure/ui/components/CardReviewItem';
import { COVERAGE_CARD, createFakeReviewApi } from '../../doubles/fakeReviewApi';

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

    expect(await screen.findByText('Écart mineur · 13 %')).toBeInTheDocument();
    expect(api.evaluateMeasure).toHaveBeenCalledWith('card-1', { measuredValue: 70 });
    expect(api.reviewCard).not.toHaveBeenCalled();
  });

  it('should keep the buttons disabled until a measure is entered', () => {
    render(<CardReviewItem card={COVERAGE_CARD} api={createFakeReviewApi()} />);

    expect(screen.getByRole('button', { name: 'Prévisualiser l’écart' })).toBeDisabled();
  });
});
