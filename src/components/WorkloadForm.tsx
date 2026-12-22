'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { analyseWorkload } from '@/lib/engine/report';
import { saveDrafts, updateDraft, useDrafts } from '@/lib/draft-store';
import { money } from '@/lib/format';
import { blankLine, exampleDraft, MAX_LINES, parseDraft, type DraftLine } from '@/lib/workload';
import { LineEditor } from './LineEditor';

const newId = () => `line-${Date.now().toString(36)}`;

export function WorkloadForm() {
  const router = useRouter();
  const drafts = useDrafts();
  const [showErrors, setShowErrors] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  if (!drafts) return <div className="form-placeholder" aria-hidden="true" />;

  const parsed = drafts.map(parseDraft);
  const complete = parsed.flatMap(p => (p.line ? [p.line] : []));
  const today = complete.length > 0 ? analyseWorkload(complete).currentMonthly : null;
  const untouched = drafts.length === 1 && !drafts[0]!.requests && !drafts[0]!.inputTokens && !drafts[0]!.outputTokens;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (parsed.every(p => p.line)) {
      router.push('/results');
      return;
    }
    setShowErrors(true);
    // Wait for the messages to render, then take the user to the first one.
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  }

  function remove(id: string) {
    const rest = drafts!.filter(d => d.id !== id);
    saveDrafts(rest.length > 0 ? rest : [blankLine(newId())]);
  }

  const change = (id: string) => (next: Partial<DraftLine>) => updateDraft(id, next);

  return (
    <form ref={form} onSubmit={submit} noValidate className="workload">
      {untouched && (
        <p className="try-example">
          Just looking?{' '}
          <button type="button" className="link" onClick={() => saveDrafts(exampleDraft())}>
            Fill in an example workload
          </button>
        </p>
      )}

      {drafts.map((draft, index) => (
        <LineEditor
          key={draft.id}
          draft={draft}
          index={index}
          errors={showErrors ? parsed[index]!.errors : {}}
          onChange={change(draft.id)}
          onRemove={drafts.length > 1 ? () => remove(draft.id) : undefined}
        />
      ))}

      {drafts.length < MAX_LINES ? (
        <button type="button" className="button quiet" onClick={() => saveDrafts([...drafts, blankLine(newId())])}>
          Add another workload
        </button>
      ) : (
        <p className="hint">That is the limit of {MAX_LINES} workloads. Combine similar ones if you have more.</p>
      )}

      <div className="total-bar">
        <p aria-live="polite">
          {today === null ? (
            'Your monthly cost appears here as you type.'
          ) : (
            <>
              At list price you spend <strong>{money(today)}</strong> a month
              {complete.length < drafts.length ? `, counting ${complete.length} of ${drafts.length} workloads` : ''}
            </>
          )}
        </p>
        <button type="submit" className="button">
          Check my bill
        </button>
      </div>
    </form>
  );
}
