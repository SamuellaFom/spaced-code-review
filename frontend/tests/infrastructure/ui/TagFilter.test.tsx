import '@testing-library/jest-dom/vitest';
import userEvent from '@testing-library/user-event';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TagFilter } from '../../../src/infrastructure/ui/components/TagFilter';

describe('TagFilter', () => {
  it('should send the tags typed by the user, cleaned up', async () => {
    const onChange = vi.fn();
    render(<TagFilter activeTags={[]} onChange={onChange} />);

    await userEvent.type(screen.getByLabelText('Filtrer par tags'), ' back, front ,, back');
    await userEvent.click(screen.getByRole('button', { name: 'Filtrer' }));

    expect(onChange).toHaveBeenCalledWith(['back', 'front']);
  });

  it('should start from the active tags and let the user clear them', async () => {
    const onChange = vi.fn();
    render(<TagFilter activeTags={['back']} onChange={onChange} />);
    expect(screen.getByLabelText('Filtrer par tags')).toHaveValue('back');

    await userEvent.click(screen.getByRole('button', { name: 'Effacer' }));

    expect(onChange).toHaveBeenCalledWith([]);
    expect(screen.getByLabelText('Filtrer par tags')).toHaveValue('');
  });

  it('should not offer to clear a filter that is not active', () => {
    render(<TagFilter activeTags={[]} onChange={vi.fn()} />);

    expect(screen.queryByRole('button', { name: 'Effacer' })).not.toBeInTheDocument();
  });
});
