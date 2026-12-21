import userEvent from '@testing-library/user-event';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { NewCard } from '../../../src/domain/models';
import { CardForm } from '../../../src/infrastructure/ui/components/CardForm';
import { ALL_METRICS, COMPLEXITY_METRIC, COVERAGE_METRIC } from '../../doubles/metricFixtures';

function renderForm(
  onCreate: (card: NewCard) => Promise<void> = vi.fn().mockResolvedValue(undefined),
) {
  render(<CardForm metrics={ALL_METRICS} onCreate={onCreate} />);
  return onCreate;
}

const createButton = () => screen.getByRole('button', { name: 'Créer la fiche' });

describe('CardForm', () => {
  it('should offer the metrics sent by the back', () => {
    renderForm();

    const labels = screen.getAllByRole('option').map((option) => option.textContent);
    expect(labels).toEqual(ALL_METRICS.map((metric) => metric.label));
  });

  it('should explain how the selected metric is judged', async () => {
    renderForm();
    expect(screen.getByText(/supérieure ou égale au seuil \(en %\)/)).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Métrique'), COMPLEXITY_METRIC.label);

    expect(screen.getByText(/inférieure ou égale au seuil\./)).toBeInTheDocument();
  });

  it('should require a module', async () => {
    const onCreate = renderForm();

    await userEvent.type(screen.getByLabelText('Seuil'), '80');
    await userEvent.click(createButton());

    expect(screen.getByText('Le module est obligatoire.')).toBeInTheDocument();
    expect(onCreate).not.toHaveBeenCalled();
  });

  it.each(['', '0', '-3'])('should refuse the threshold "%s"', async (threshold) => {
    const onCreate = renderForm();

    await userEvent.type(screen.getByLabelText('Module'), 'src/a.ts');
    if (threshold !== '') {
      await userEvent.type(screen.getByLabelText('Seuil'), threshold);
    }
    await userEvent.click(createButton());

    expect(
      screen.getByText('Le seuil doit être un nombre strictement positif.'),
    ).toBeInTheDocument();
    expect(onCreate).not.toHaveBeenCalled();
  });

  it('should create the card with the trimmed module, the chosen metric and the cleaned tags', async () => {
    const onCreate = renderForm();

    await userEvent.type(screen.getByLabelText('Module'), '  src/a.ts ');
    await userEvent.selectOptions(screen.getByLabelText('Métrique'), COMPLEXITY_METRIC.label);
    await userEvent.type(screen.getByLabelText('Seuil'), '10');
    await userEvent.type(screen.getByLabelText(/^Tags/), 'back, domain,, back');
    await userEvent.click(createButton());

    expect(onCreate).toHaveBeenCalledWith({
      module: 'src/a.ts',
      metric: 'CYCLOMATIC_COMPLEXITY',
      threshold: 10,
      tags: ['back', 'domain'],
    });
  });

  it('should use the first metric when the user does not pick one', async () => {
    const onCreate = renderForm();

    await userEvent.type(screen.getByLabelText('Module'), 'src/a.ts');
    await userEvent.type(screen.getByLabelText('Seuil'), '80');
    await userEvent.click(createButton());

    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({ metric: COVERAGE_METRIC.code, tags: [] }),
    );
  });

  it('should empty the fields and confirm once the card is created', async () => {
    renderForm();

    await userEvent.type(screen.getByLabelText('Module'), 'src/a.ts');
    await userEvent.type(screen.getByLabelText('Seuil'), '80');
    await userEvent.click(createButton());

    expect(await screen.findByText('Fiche créée.')).toBeInTheDocument();
    expect(screen.getByLabelText('Module')).toHaveValue('');
    expect(screen.getByLabelText('Seuil')).toHaveValue(null);
  });

  it('should show the server message and keep the fields when the creation fails', async () => {
    renderForm(vi.fn().mockRejectedValue(new Error('Métrique inconnue.')));

    await userEvent.type(screen.getByLabelText('Module'), 'src/a.ts');
    await userEvent.type(screen.getByLabelText('Seuil'), '80');
    await userEvent.click(createButton());

    expect(await screen.findByRole('alert')).toHaveTextContent('Métrique inconnue.');
    expect(screen.getByLabelText('Module')).toHaveValue('src/a.ts');
    expect(screen.queryByText('Fiche créée.')).not.toBeInTheDocument();
  });

  it('should disable the button while the card is being created', async () => {
    let finish: () => void = () => {};
    renderForm(vi.fn().mockReturnValue(new Promise<void>((resolve) => (finish = resolve))));

    await userEvent.type(screen.getByLabelText('Module'), 'src/a.ts');
    await userEvent.type(screen.getByLabelText('Seuil'), '80');
    await userEvent.click(createButton());

    expect(createButton()).toBeDisabled();
    finish();
    expect(await screen.findByText('Fiche créée.')).toBeInTheDocument();
    expect(createButton()).toBeEnabled();
  });

  it('should not be submittable while the metrics are not loaded', () => {
    render(<CardForm metrics={[]} onCreate={vi.fn()} />);

    expect(createButton()).toBeDisabled();
    expect(screen.getByLabelText('Métrique')).toBeDisabled();
  });
});
