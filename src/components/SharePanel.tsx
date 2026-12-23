'use client';

import { useId, useRef, useState } from 'react';
import type { WorkloadReport } from '@/lib/engine/report';
import { money } from '@/lib/format';
import { SPEND_BANDS } from '@/lib/lead-options';
import { shareMessage } from '@/lib/share-problems';
import type { DraftLine } from '@/lib/workload';

type Wish = 'report' | 'call' | 'alerts';

/** What we offer depends on how much there is to save. The report itself is on the page already, for free. */
function offerFor(report: WorkloadReport): { title: string; text: string; wish: Wish; button: string } {
  if (report.verdict === 'high') {
    const committed = report.leverTotals.find(l => l.lever === 'committed')?.saving ?? 0;
    return {
      title: `Talk to Meterline about the last ${money(committed)}`,
      text: 'At your volume, committed capacity is worth a 20-minute call. We send you this report and arrange a time by email.',
      wish: 'call',
      button: 'Ask for a call',
    };
  }
  if (report.verdict === 'low') {
    return {
      title: 'Hear from us when prices drop',
      text: 'There is little to gain today. We can write once a price change beats what you pay now, and not before.',
      wish: 'alerts',
      button: 'Tell me when prices drop',
    };
  }
  return { title: 'Keep this report', text: 'We email you a link you can open again or send to your team.', wish: 'report', button: 'Email me the report' };
}

async function post(path: string, body: unknown): Promise<Record<string, unknown>> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  }).catch(() => null);
  const answer = (await response?.json().catch(() => null)) as Record<string, unknown> | null;
  if (!response?.ok || !answer) throw new Error(shareMessage(answer?.problem));
  return answer;
}

export function SharePanel({ report, drafts }: { report: WorkloadReport; drafts: DraftLine[] }) {
  const id = useId();
  const offer = offerFor(report);
  const saved = useRef<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [done, setDone] = useState('');
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);

  /** Saves the report once, however many of the buttons are used. */
  async function saveOnce(): Promise<string> {
    saved.current ??= String((await post('/api/reports', { drafts })).id);
    setLink(new URL(`/r/${saved.current}`, window.location.origin).href);
    return saved.current;
  }

  async function run(task: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setProblem('');
    try {
      await task();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : shareMessage('failed'));
    } finally {
      setBusy(false);
    }
  }

  function sendEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const pressed = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const wish = (pressed?.value || offer.wish) as Wish;
    const email = String(form.get('email') ?? '').trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setProblem(shareMessage('bad_email'));
      document.getElementById(`${id}-email`)?.focus();
      return;
    }
    void run(async () => {
      const reportId = await saveOnce();
      const { emailed } = await post('/api/leads', {
        reportId,
        email,
        company: form.get('company'),
        role: form.get('role'),
        spendBand: form.get('spendBand'),
        website: form.get('website'),
        wantsCall: wish === 'call',
        wantsPriceAlerts: wish === 'alerts',
      });
      const noted = { report: '', call: ' Meterline has your request for a call.', alerts: ' You are on the list for price drops.' }[wish];
      setDone((emailed ? `Sent to ${email}.` : 'Saved. We could not email it just now, so keep the link below.') + noted);
    });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      document.querySelector<HTMLInputElement>(`#${CSS.escape(`${id}-link`)}`)?.select();
    }
  }

  return (
    <section className="sheet share" aria-labelledby={`${id}-title`}>
      <div>
        <h2 id={`${id}-title`}>{offer.title}</h2>
        <p className="hint">{offer.text}</p>
      </div>

      {done ? (
        <p role="status" className="done">
          {done}
        </p>
      ) : (
        <form onSubmit={sendEmail} noValidate>
          <div className="grid two">
            <div className="field">
              <label htmlFor={`${id}-email`}>Work email</label>
              <input id={`${id}-email`} name="email" type="email" autoComplete="email" maxLength={254} required aria-describedby={`${id}-problem`} />
            </div>
            <div className="field">
              <label htmlFor={`${id}-company`}>Company (optional)</label>
              <input id={`${id}-company`} name="company" autoComplete="organization" maxLength={100} />
            </div>
            <div className="field">
              <label htmlFor={`${id}-role`}>Your role (optional)</label>
              <input id={`${id}-role`} name="role" autoComplete="organization-title" maxLength={100} />
            </div>
            <div className="field">
              <label htmlFor={`${id}-band`}>Monthly LLM spend (optional)</label>
              <select id={`${id}-band`} name="spendBand" defaultValue="">
                <option value="">Prefer not to say</option>
                {SPEND_BANDS.map(band => (
                  <option key={band}>{band}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="trap" aria-hidden="true">
            <label>
              Leave this empty
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div className="actions">
            <button type="submit" value={offer.wish} className="button" aria-disabled={busy || undefined}>
              {offer.button}
            </button>
            {offer.wish !== 'report' && (
              <button type="submit" value="report" className="link">
                Just email me the report
              </button>
            )}
          </div>
        </form>
      )}

      <p id={`${id}-problem`} role="alert" className="error">
        {problem}
      </p>

      <div className="public-link">
        {link ? (
          <>
            <div className="field">
              <label htmlFor={`${id}-link`}>Public link</label>
              <input id={`${id}-link`} readOnly value={link} onFocus={e => e.target.select()} />
            </div>
            <div className="actions">
              <button type="button" className="button quiet" onClick={copy}>
                {copied ? 'Copied' : 'Copy link'}
              </button>
              <a className="link" href={`https://wa.me/?text=${encodeURIComponent(link)}`} target="_blank" rel="noreferrer">
                Send on WhatsApp
              </a>
            </div>
          </>
        ) : (
          <button type="button" className="button quiet" aria-disabled={busy || undefined} onClick={() => void run(async () => void (await saveOnce()))}>
            Create a public link
          </button>
        )}
        <p className="hint">Anyone with the link sees the numbers and models. Your email, company and workload names stay out of it.</p>
      </div>
    </section>
  );
}
