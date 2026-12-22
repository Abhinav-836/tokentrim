'use client';

import { useId, useState } from 'react';
import { MAX_TEXT } from '@/lib/intake/limits';
import { messageFor } from '@/lib/intake/problems';
import { restoreDrafts, type DraftLine } from '@/lib/workload';

/** Gives up a little after the server does, so a dead connection never leaves the button spinning. */
const GIVE_UP_MS = 22_000;

export function PlainEnglish({ onLines }: { onLines: (lines: DraftLine[]) => void }) {
  const id = useId();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (text.trim().length < 15) {
      setMessage(messageFor('too_short'));
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(GIVE_UP_MS),
      });
      const body = (await response.json()) as { lines?: unknown; problem?: unknown };
      // The same check as stored data: nothing reaches the form without it.
      const lines = response.ok ? restoreDrafts(JSON.stringify(body.lines)) : null;
      if (lines) onLines(lines);
      else setMessage(messageFor(body.problem));
    } catch {
      setMessage(messageFor('failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={send} className="sheet plain" noValidate>
      <div className="field">
        <label htmlFor={`${id}-text`}>Describe what you run, in your own words</label>
        <textarea
          id={`${id}-text`}
          rows={4}
          maxLength={MAX_TEXT}
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="We use Claude Sonnet 5.6 for support chat, about 6,000 messages a day, with a long system prompt. Every night GPT-6 Luna tags 20,000 tickets."
          aria-describedby={`${id}-help ${id}-problem`}
        />
        <p id={`${id}-help`} className="hint">
          Groq&apos;s AI reads this text to fill in the form. We don&apos;t store it, but leave out names and secrets.
        </p>
      </div>
      <p id={`${id}-problem`} role="alert" className="error">
        {message}
      </p>
      <button type="submit" className="button" aria-disabled={busy || undefined}>
        {busy ? 'Reading…' : 'Fill in the form'}
      </button>
    </form>
  );
}
