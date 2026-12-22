'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { analyseWorkload } from '@/lib/engine/report';
import { saveDrafts, updateDraft, useDrafts } from '@/lib/draft-store';
import { money } from '@/lib/format';
import { blankLine, countGuesses, exampleDraft, MAX_LINES, parseDraft, type DraftLine } from '@/lib/workload';
import { LineEditor } from './LineEditor';
import { PlainEnglish } from './PlainEnglish';

const newId = () => `line-${Date.now().toString(36)}`;

export function WorkloadForm({ plainEnglish }: { plainEnglish: boolean }) {
  const router = useRouter();
  const drafts = useDrafts();
  const [showErrors, setShowErrors] = useState(false);
  /** Set once the plain-English box has filled the form, with what was in the form before that. */
  const [filled, setFilled] = useState<{ before: DraftLine[] | null } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const filledNote = useRef<HTMLDivElement>(null);

  if (!drafts) return <div className="form-placeholder" aria-hidden="true" />;

  const parsed = drafts.map(parseDraft);
  const complete = parsed.flatMap(p => (p.line ? [p.line] : []));
  const guesses = countGuesses(drafts);
  const today = complete.length > 0 ? analyseWorkload(complete).currentMonthly : null;
  const untouched = drafts.length === 1 && !drafts[0]!.requests && !drafts[0]!.inputTokens && !drafts[0]!.outputTokens;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (parsed.every(p => p.line)) {
      // Going ahead accepts the values we guessed, so they are the user's own from here on.
      if (guesses > 0) saveDrafts(drafts!.map(draft => ({ ...draft, guessed: undefined })));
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

  function fillIn(lines: DraftLine[]) {
    setFilled({ before: untouched ? null : drafts });
    setShowErrors(false);
    saveDrafts(lines);
    requestAnimationFrame(() => filledNote.current?.focus());
  }

  const change = (id: string) => (next: Partial<DraftLine>) => updateDraft(id, next);

  const missing = parsed.filter(p => !p.line).length;

  return (
    <div className="workload">
      {plainEnglish && <PlainEnglish onLines={fillIn} />}

      {(filled || guesses > 0) && (
        <div ref={filledNote} tabIndex={-1} className="filled-note">
          <p>
            <strong>
              {guesses === 0
                ? 'The form is filled in. Check it before you look at the bill.'
                : `Check the ${guesses === 1 ? 'value' : `${guesses} values`} marked “our guess” before you see a cost.`}
            </strong>{' '}
            {missing > 0 ? 'We left a number blank where you did not give one.' : ''}
          </p>
          {filled?.before && (
            <button
              type="button"
              className="link"
              onClick={() => {
                saveDrafts(filled.before!);
                setFilled(null);
              }}
            >
              Put back what I had before
            </button>
          )}
        </div>
      )}

      <form ref={form} onSubmit={submit} noValidate className="workload">
        {untouched && (
          <p className="try-example">
            {plainEnglish && 'Or fill in the form yourself. '}Just looking?{' '}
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
            {guesses > 0 ? (
              `${guesses} ${guesses === 1 ? 'value is' : 'values are'} our guess. Change any that are wrong.`
            ) : today === null ? (
              'Your monthly cost appears here as you type.'
            ) : (
              <>
                At list price you spend <strong>{money(today)}</strong> a month
                {complete.length < drafts.length ? `, counting ${complete.length} of ${drafts.length} workloads` : ''}
              </>
            )}
          </p>
          <button type="submit" className="button">
            {guesses > 0 ? 'These look right, check my bill' : 'Check my bill'}
          </button>
        </div>
      </form>
    </div>
  );
}
