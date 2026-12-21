import type { Card, Level, Metric } from '../../../domain/models';
import { formatThreshold, levelLabel } from '../cardFormat';

interface CardTableProps {
  cards: Card[];
  metrics: Metric[];
}

function LevelBadge({ level }: { level: Level }) {
  const className = level === 'STABILIZED' ? 'badge badge-stabilized' : 'badge';
  return <span className={className}>{levelLabel(level)}</span>;
}

export function CardTable({ cards, metrics }: CardTableProps) {
  return (
    <table>
      <thead>
        <tr>
          <th scope="col">Module</th>
          <th scope="col">Métrique</th>
          <th scope="col">Seuil</th>
          <th scope="col">Niveau</th>
          <th scope="col">Tags</th>
        </tr>
      </thead>
      <tbody>
        {cards.map((card) => {
          const metric = metrics.find((candidate) => candidate.code === card.metric);
          return (
            <tr key={card.id}>
              <td className="module">{card.module}</td>
              <td>{metric?.label ?? card.metric}</td>
              <td>{formatThreshold(card.threshold, metric?.unit ?? '')}</td>
              <td>
                <LevelBadge level={card.level} />
              </td>
              <td>
                {card.tags?.map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                  </span>
                ))}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
