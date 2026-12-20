import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Card } from '../../../src/domain/models';
import { CardTable } from '../../../src/infrastructure/ui/components/CardTable';
import { ALL_METRICS } from '../../doubles/metricFixtures';

const coverageCard: Card = {
  id: 'card-1',
  module: 'src/domain/orders/OrderService.ts',
  metric: 'TEST_COVERAGE',
  threshold: 80,
  tags: ['back', 'domain'],
  level: 'LEVEL_2',
  lastReviewDate: null,
};

const stabilizedCard: Card = {
  id: 'card-2',
  module: 'src/api/server.ts',
  metric: 'FUNCTION_LENGTH',
  threshold: 30,
  level: 'STABILIZED',
};

function rowOf(module: string): HTMLElement {
  return screen.getByText(module).closest('tr') as HTMLElement;
}

describe('CardTable', () => {
  it('should show the module, the metric, the threshold with its unit, the level and the tags', () => {
    render(<CardTable cards={[coverageCard]} metrics={ALL_METRICS} />);

    const row = within(rowOf(coverageCard.module));
    expect(row.getByText('Couverture de test')).toBeInTheDocument();
    expect(row.getByText('80 %')).toBeInTheDocument();
    expect(row.getByText('Niveau 2')).toBeInTheDocument();
    expect(row.getByText('back')).toBeInTheDocument();
    expect(row.getByText('domain')).toBeInTheDocument();
  });

  it('should show a badge for a stabilized card, and no tag when it has none', () => {
    render(<CardTable cards={[stabilizedCard]} metrics={ALL_METRICS} />);

    const row = within(rowOf(stabilizedCard.module));
    expect(row.getByText('Stabilisée')).toHaveClass('badge-stabilized');
    expect(row.getByText('30 lignes')).toBeInTheDocument();
    expect(row.queryByText('back')).not.toBeInTheDocument();
  });

  it('should list every card, one row each', () => {
    render(<CardTable cards={[coverageCard, stabilizedCard]} metrics={ALL_METRICS} />);

    expect(screen.getAllByRole('row')).toHaveLength(3);
  });

  it('should fall back on the metric code when the metric is unknown', () => {
    const card: Card = { ...coverageCard, metric: 'PARAMETER_COUNT' };
    render(<CardTable cards={[card]} metrics={ALL_METRICS} />);

    expect(within(rowOf(card.module)).getByText('PARAMETER_COUNT')).toBeInTheDocument();
  });
});
