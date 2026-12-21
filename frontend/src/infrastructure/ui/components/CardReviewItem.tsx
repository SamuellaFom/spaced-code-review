import { useState } from 'react';
import type { ReviewApiPort } from '../../../application/ports/ReviewApiPort';
import type { Card, Evaluation, ReviewOutcome } from '../../../domain/models';
import { errorMessage, levelLabel } from '../cardFormat';
import { conformityLabel, formatDeviationRate } from '../format';

interface CardReviewItemProps {
  card: Card;
  api: ReviewApiPort;
}

export function CardReviewItem({ card, api }: CardReviewItemProps) {
  const [measure, setMeasure] = useState('');
  const [forceConformity, setForceConformity] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const measuredValue = Number(measure);
  const canSend = measure.trim() !== '' && !pending;

  function changeMeasure(value: string): void {
    setMeasure(value);
    setEvaluation(null);
  }

  async function callApi(action: () => Promise<void>): Promise<void> {
    setError(null);
    setPending(true);
    try {
      await action();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setPending(false);
    }
  }

  async function preview(): Promise<void> {
    await callApi(async () => {
      setEvaluation(await api.evaluateMeasure(card.id, { measuredValue }));
    });
  }

  async function review(): Promise<void> {
    await callApi(async () => {
      setOutcome(await api.reviewCard(card.id, { measuredValue, forceConformity }));
    });
  }

  return (
    <li>
      <h3>{card.module}</h3>
      <p>{`${card.metric} · seuil ${card.threshold} · ${levelLabel(card.level)}`}</p>

      {outcome ? (
        <p>
          {`Revue enregistrée : ${levelLabel(outcome.previousLevel)} → ${levelLabel(outcome.card.level)}`}
          {outcome.waived ? ' (dérogation)' : ''}
        </p>
      ) : (
        <div>
          <label>
            Mesure
            <input
              type="number"
              value={measure}
              onChange={(event) => changeMeasure(event.target.value)}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={forceConformity}
              onChange={(event) => setForceConformity(event.target.checked)}
            />
            Forcer la conformité (dérogation)
          </label>
          <button type="button" disabled={!canSend} onClick={preview}>
            Prévisualiser l’écart
          </button>
          <button type="button" disabled={!canSend} onClick={review}>
            Valider la revue
          </button>
          {evaluation && (
            <p>{`${conformityLabel(evaluation.conformity)} · ${formatDeviationRate(evaluation.deviationRate)}`}</p>
          )}
        </div>
      )}

      {error && <p role="alert">{error}</p>}
    </li>
  );
}
