import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../../src/App';
import { createFakeReviewApi } from '../doubles/fakeReviewApi';

describe('App', () => {
  it('should show the title and the cards page', async () => {
    render(<App api={createFakeReviewApi()} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Revue de code espacée' }),
    ).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 2, name: 'Fiches' })).toBeInTheDocument();
    expect(await screen.findByText('Aucune fiche pour le moment.')).toBeInTheDocument();
  });
});
