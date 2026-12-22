'use client';

import { useId } from 'react';
import { MODEL_PRICES } from '@/data/prices';
import { PROVIDER_NAMES, PROVIDERS, QUALITY_NEEDS, TASK_TYPES, type QualityNeed, type TaskType } from '@/lib/types';
import { MAX_LABEL, QUALITY_LABELS, TASK_LABELS, type DraftErrors, type DraftField, type DraftLine, type GuessableField } from '@/lib/workload';

interface Props {
  draft: DraftLine;
  index: number;
  errors: DraftErrors;
  onChange: (change: Partial<DraftLine>) => void;
  onRemove?: () => void;
}

export function LineEditor({ draft, index, errors, onChange, onRemove }: Props) {
  const id = useId();
  const name = draft.label.trim() || `Workload ${index + 1}`;

  /** Part of the label, so screen readers hear it with the field's name. */
  const guess = (field: GuessableField) => draft.guessed?.includes(field) && <span className="guess">our guess</span>;

  const count = (field: DraftField, label: string, hint: string) => {
    const error = errors[field];
    return (
      <div className="field">
        <label htmlFor={`${id}-${field}`}>
          {label} {guess(field)}
        </label>
        <input
          id={`${id}-${field}`}
          inputMode="numeric"
          autoComplete="off"
          maxLength={20}
          value={draft[field]}
          onChange={e => onChange({ [field]: e.target.value })}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-${field}-help`}
        />
        <p id={`${id}-${field}-help`} className={error ? 'error' : 'hint'}>
          {error ?? hint}
        </p>
      </div>
    );
  };

  const share = (field: 'cachePercent' | 'batchPercent', label: string, hint: string) => (
    <div className="field">
      <label htmlFor={`${id}-${field}`}>
        {label} <output htmlFor={`${id}-${field}`}>{draft[field]}%</output> {guess(field)}
      </label>
      <input
        id={`${id}-${field}`}
        type="range"
        min={0}
        max={100}
        step={5}
        value={draft[field]}
        onChange={e => onChange({ [field]: Number(e.target.value) })}
        aria-describedby={`${id}-${field}-help`}
      />
      <p id={`${id}-${field}-help`} className="hint">
        {hint}
      </p>
    </div>
  );

  return (
    <fieldset className="sheet line">
      <legend className="sr-only">{name}</legend>
      <div className="line-head">
        <div className="field">
          <label htmlFor={`${id}-label`}>What is it for? (optional)</label>
          <input
            id={`${id}-label`}
            value={draft.label}
            maxLength={MAX_LABEL}
            placeholder={`Workload ${index + 1}`}
            onChange={e => onChange({ label: e.target.value })}
          />
        </div>
        {onRemove && (
          <button type="button" className="link" onClick={onRemove}>
            Remove<span className="sr-only"> {name}</span>
          </button>
        )}
      </div>

      <div className="grid three">
        <div className="field">
          <label htmlFor={`${id}-model`}>Model you use now {guess('modelId')}</label>
          <select id={`${id}-model`} value={draft.modelId} onChange={e => onChange({ modelId: e.target.value })}>
            {PROVIDERS.map(provider => (
              <optgroup key={provider} label={PROVIDER_NAMES[provider]}>
                {MODEL_PRICES.filter(m => m.provider === provider).map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor={`${id}-task`}>Kind of task {guess('taskType')}</label>
          <select id={`${id}-task`} value={draft.taskType} onChange={e => onChange({ taskType: e.target.value as TaskType })}>
            {TASK_TYPES.map(t => (
              <option key={t} value={t}>
                {TASK_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor={`${id}-quality`}>Quality you need {guess('quality')}</label>
          <select id={`${id}-quality`} value={draft.quality} onChange={e => onChange({ quality: e.target.value as QualityNeed })}>
            {QUALITY_NEEDS.map(q => (
              <option key={q} value={q}>
                {QUALITY_LABELS[q]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid three">
        {count('requests', 'Requests per month', 'API calls, not users.')}
        {count('inputTokens', 'Tokens in, per request', 'System prompt and context included. 750 words is about 1,000.')}
        {count('outputTokens', 'Tokens out, per request', 'The average reply.')}
      </div>

      <div className="grid two">
        {share('cachePercent', 'Input that repeats every time', 'A shared system prompt or document. This part can be cached.')}
        {share('batchPercent', 'Requests that can wait 24 hours', 'Nightly jobs, back-fills, reports. These can be batched.')}
      </div>
    </fieldset>
  );
}
