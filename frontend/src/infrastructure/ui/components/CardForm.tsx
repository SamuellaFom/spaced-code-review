import { useState, type FormEvent } from 'react';
import type { Metric, NewCard } from '../../../domain/models';
import { errorMessage } from '../cardFormat';
import { parseTags } from '../tags';

interface CardFormProps {
  metrics: Metric[];
  onCreate: (card: NewCard) => Promise<void>;
}

interface FieldErrors {
  module?: string;
  threshold?: string;
}

function findErrors(module: string, threshold: string): FieldErrors {
  const errors: FieldErrors = {};
  if (module.trim() === '') {
    errors.module = 'Le module est obligatoire.';
  }
  const value = Number(threshold);
  if (threshold.trim() === '' || Number.isNaN(value) || value <= 0) {
    errors.threshold = 'Le seuil doit être un nombre strictement positif.';
  }
  return errors;
}

function conformityHint(metric: Metric): string {
  const direction =
    metric.comparison === 'AT_LEAST' ? 'supérieure ou égale' : 'inférieure ou égale';
  const unit = metric.unit === '' ? '' : ` (en ${metric.unit})`;
  return `Conforme si la mesure est ${direction} au seuil${unit}.`;
}

export function CardForm({ metrics, onCreate }: CardFormProps) {
  const [module, setModule] = useState('');
  const [metricCode, setMetricCode] = useState('');
  const [threshold, setThreshold] = useState('');
  const [tags, setTags] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);
  const [pending, setPending] = useState(false);

  const selectedMetric = metrics.find((metric) => metric.code === metricCode) ?? metrics[0];

  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setCreated(false);
    setServerError(null);

    const foundErrors = findErrors(module, threshold);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0 || !selectedMetric) {
      return;
    }

    setPending(true);
    try {
      await onCreate({
        module: module.trim(),
        metric: selectedMetric.code,
        threshold: Number(threshold),
        tags: parseTags(tags),
      });
      setModule('');
      setThreshold('');
      setTags('');
      setCreated(true);
    } catch (error) {
      setServerError(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card-form" onSubmit={submit} noValidate>
      <h2>Nouvelle fiche</h2>

      <div className="field">
        <label htmlFor="card-module">Module</label>
        <input
          id="card-module"
          type="text"
          value={module}
          placeholder="src/order/OrderService.ts"
          aria-invalid={errors.module !== undefined}
          onChange={(event) => setModule(event.target.value)}
        />
        {errors.module && <p className="error">{errors.module}</p>}
      </div>

      <div className="field">
        <label htmlFor="card-metric">Métrique</label>
        <select
          id="card-metric"
          value={selectedMetric?.code ?? ''}
          disabled={metrics.length === 0}
          onChange={(event) => setMetricCode(event.target.value)}
        >
          {metrics.map((metric) => (
            <option key={metric.code} value={metric.code}>
              {metric.label}
            </option>
          ))}
        </select>
        {selectedMetric && <p className="hint">{conformityHint(selectedMetric)}</p>}
      </div>

      <div className="field">
        <label htmlFor="card-threshold">Seuil</label>
        <input
          id="card-threshold"
          type="number"
          step="any"
          value={threshold}
          aria-invalid={errors.threshold !== undefined}
          onChange={(event) => setThreshold(event.target.value)}
        />
        {errors.threshold && <p className="error">{errors.threshold}</p>}
      </div>

      <div className="field">
        <label htmlFor="card-tags">Tags (séparés par des virgules)</label>
        <input
          id="card-tags"
          type="text"
          value={tags}
          placeholder="back, domain"
          onChange={(event) => setTags(event.target.value)}
        />
      </div>

      <button type="submit" disabled={pending || metrics.length === 0}>
        Créer la fiche
      </button>

      {created && <p className="notice">Fiche créée.</p>}
      {serverError && (
        <p role="alert" className="error">
          {serverError}
        </p>
      )}
    </form>
  );
}
