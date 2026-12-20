import '@testing-library/jest-dom/vitest';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../../src/App';

describe('App', () => {
  it('should render main heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: /get started/i })).toBeInTheDocument();
  });
});
