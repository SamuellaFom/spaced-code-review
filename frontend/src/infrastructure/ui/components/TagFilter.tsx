import { useState, type FormEvent } from 'react';
import { parseTags } from '../tags';

interface TagFilterProps {
  activeTags: string[];
  onChange: (tags: string[]) => void;
}

export function TagFilter({ activeTags, onChange }: TagFilterProps) {
  const [text, setText] = useState(activeTags.join(', '));

  function applyFilter(event: FormEvent): void {
    event.preventDefault();
    onChange(parseTags(text));
  }

  function clearFilter(): void {
    setText('');
    onChange([]);
  }

  return (
    <form className="tag-filter" onSubmit={applyFilter}>
      <label htmlFor="tag-filter">Filtrer par tags</label>
      <input
        id="tag-filter"
        type="text"
        value={text}
        placeholder="back, domain"
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit">Filtrer</button>
      {activeTags.length > 0 && (
        <button type="button" className="secondary" onClick={clearFilter}>
          Effacer
        </button>
      )}
      <p className="hint">
        Tags séparés par des virgules : on garde les fiches qui en ont au moins un.
      </p>
    </form>
  );
}
