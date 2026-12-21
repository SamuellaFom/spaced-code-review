import { useEffect, useState } from 'react';
import type { ReviewApiPort } from '../../../application/ports/ReviewApiPort';
import type { Card, Metric, NewCard } from '../../../domain/models';
import { errorMessage } from '../cardFormat';
import { CardForm } from './CardForm';
import { CardTable } from './CardTable';
import { TagFilter } from './TagFilter';

interface CardsPageProps {
  api: ReviewApiPort;
}

export function CardsPage({ api }: CardsPageProps) {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [cardsLoaded, setCardsLoaded] = useState(false);
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [reloadCount, setReloadCount] = useState(0);
  const [metricsError, setMetricsError] = useState<string | null>(null);
  const [cardsError, setCardsError] = useState<string | null>(null);

  useEffect(() => {
    let outdated = false;
    api
      .getMetrics()
      .then((loaded) => {
        if (!outdated) setMetrics(loaded);
      })
      .catch((error) => {
        if (!outdated) setMetricsError(errorMessage(error));
      });
    return () => {
      outdated = true;
    };
  }, [api]);

  useEffect(() => {
    let outdated = false;
    api
      .getCards(activeTags.length > 0 ? activeTags : undefined)
      .then((loaded) => {
        if (outdated) return;
        setCards(loaded);
        setCardsLoaded(true);
        setCardsError(null);
      })
      .catch((error) => {
        if (!outdated) setCardsError(errorMessage(error));
      });
    return () => {
      outdated = true;
    };
  }, [api, activeTags, reloadCount]);

  async function createCard(card: NewCard): Promise<void> {
    await api.createCard(card);
    setReloadCount((count) => count + 1);
  }

  function emptyMessage(): string {
    if (!cardsLoaded) return 'Chargement…';
    return activeTags.length > 0 ? 'Aucune fiche avec ces tags.' : 'Aucune fiche pour le moment.';
  }

  return (
    <div className="cards-page">
      <section>
        <h2>Fiches</h2>
        <TagFilter activeTags={activeTags} onChange={setActiveTags} />
        {cardsError && (
          <p role="alert" className="error">
            {cardsError}
          </p>
        )}
        {cards.length === 0 ? (
          <p className="empty">{emptyMessage()}</p>
        ) : (
          <CardTable cards={cards} metrics={metrics} />
        )}
      </section>

      <section>
        {metricsError && (
          <p role="alert" className="error">
            {metricsError}
          </p>
        )}
        <CardForm metrics={metrics} onCreate={createCard} />
      </section>
    </div>
  );
}
