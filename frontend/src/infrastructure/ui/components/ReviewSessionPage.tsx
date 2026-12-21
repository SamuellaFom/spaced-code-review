import { useState } from 'react';
import type { ReviewApiPort } from '../../../application/ports/ReviewApiPort';
import type { ReviewSession } from '../../../domain/models';
import { errorMessage } from '../cardFormat';
import { CardReviewItem } from './CardReviewItem';

interface ReviewSessionPageProps {
  api: ReviewApiPort;
}

export function ReviewSessionPage({ api }: ReviewSessionPageProps) {
  const [session, setSession] = useState<ReviewSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  async function startSession(): Promise<void> {
    setError(null);
    setStarting(true);
    try {
      setSession(await api.startReviewSession());
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setStarting(false);
    }
  }

  return (
    <section>
      <h2>Session de revue</h2>
      <button type="button" disabled={starting} onClick={startSession}>
        Démarrer la session du jour
      </button>
      {error && <p role="alert">{error}</p>}

      {session && (
        <>
          <h3>{`Session du ${session.date}`}</h3>
          {session.cards.length === 0 ? (
            <p>Aucune fiche à revoir aujourd’hui.</p>
          ) : (
            <ul>
              {session.cards.map((card) => (
                <CardReviewItem key={card.id} card={card} api={api} />
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
