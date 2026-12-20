import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../../src/App';
import { createFakeReviewApi } from '../doubles/fakeReviewApi';

describe('App', () => {
  it('should show the title and the review session page', () => {
    render(<App api={createFakeReviewApi()} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Revue de code espacée' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Démarrer la session du jour' })).toBeInTheDocument();
  });
});
