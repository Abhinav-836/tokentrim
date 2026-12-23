import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { localDatabase, query, setConnection } from '@/lib/server/db';
import { DAILY_CAP_USD, reserveSpend, RULES, waitFor } from '@/lib/server/limits';
import { findReport } from '@/lib/server/reports';
import { exampleDraft } from '@/lib/workload';
import { POST as postLead } from './leads/route';
import { POST as postReport } from './reports/route';

// These run against real Postgres (PGlite), so the SQL itself is tested, not a stand-in for it.
const mail = vi.fn<typeof fetch>();
const send = (route: typeof postLead, body: unknown, visitor = '1.1.1.1') =>
  route(new Request('http://localhost/api', { method: 'POST', headers: { 'x-forwarded-for': visitor }, body: JSON.stringify(body) }));
const read = async (response: Response) => [response.status, await response.json()] as const;
const newReport = async () => ((await (await send(postReport, { drafts: exampleDraft() })).json()) as { id: string }).id;

beforeEach(async () => {
  vi.stubEnv('DATABASE_URL', 'test');
  vi.stubEnv('RESEND_API_KEY', 'test-key');
  vi.stubEnv('SITE_URL', 'https://tokentrim.example');
  vi.stubGlobal('fetch', mail);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  mail.mockReset().mockImplementation(async () => Response.json({ id: 'sent' }));
  setConnection(await localDatabase());
});
afterEach(() => {
  setConnection(null);
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('POST /api/reports', () => {
  it('saves a report that a public link can open, without the names the visitor typed', async () => {
    const drafts = exampleDraft().map(draft => ({ ...draft, label: 'Acme secret project' }));
    const [status, { id }] = await read(await send(postReport, { drafts }));
    expect(status).toBe(201);
    const report = await findReport(id);
    expect(report?.lines).toHaveLength(drafts.length);
    expect(report?.monthlySaving).toBeGreaterThan(0);
    expect(JSON.stringify(await query('SELECT * FROM reports'))).not.toContain('Acme');
  });

  it('works the numbers out itself and refuses anything incomplete', async () => {
    const good = exampleDraft();
    for (const drafts of [undefined, [], [good[0], { ...good[1], requests: '' }], [{ ...good[0], modelId: 'made/up' }], Array(11).fill(good[0])]) {
      expect(await read(await send(postReport, { drafts, monthlySaving: 1e9 }))).toEqual([400, { problem: 'bad_workload' }]);
    }
    expect(await query('SELECT * FROM reports')).toHaveLength(0);
  });

  it('finds nothing for an id that is wrong or not an id', async () => {
    expect(await findReport('AAAAAAAAAAAAAAAA')).toBeNull();
    expect(await findReport("' OR 1=1 --")).toBeNull();
  });
});

describe('POST /api/leads', () => {
  it('stores the lead and emails the link, with nothing the visitor typed in the message', async () => {
    const reportId = await newReport();
    const lead = { reportId, email: ' Priya@Acme.com ', company: 'Acme <b>', spendBand: '$1,000 to $10,000', wantsCall: true };
    expect(await read(await send(postLead, lead))).toEqual([200, { emailed: true }]);
    expect(await query('SELECT email, company, role, spend_band, wants_call FROM leads')).toEqual([
      { email: 'priya@acme.com', company: 'Acme <b>', role: null, spend_band: '$1,000 to $10,000', wants_call: true },
    ]);
    const message = JSON.parse(String(mail.mock.calls[0]![1]!.body)) as { to: string[]; text: string };
    expect(message.to).toEqual(['priya@acme.com']);
    expect(message.text).toContain(`https://tokentrim.example/r/${reportId}`);
    expect(message.text).not.toContain('Acme <b>');
  });

  it('keeps the lead when the email cannot be sent, and says so', async () => {
    mail.mockResolvedValue(new Response('no', { status: 403 }));
    expect(await read(await send(postLead, { reportId: await newReport(), email: 'a@b.co' }))).toEqual([200, { emailed: false }]);
    expect(await query('SELECT * FROM leads')).toHaveLength(1);
  });

  it('refuses bad addresses and unknown reports, and ignores scripts that fill in the hidden field', async () => {
    const reportId = await newReport();
    for (const email of ['', 'nope', 'a@b', 'a@b.co,c@d.co', 'a b@c.co']) expect((await send(postLead, { reportId, email }, email)).status).toBe(400);
    expect((await send(postLead, { reportId: 'AAAAAAAAAAAAAAAA', email: 'a@b.co' })).status).toBe(404);
    expect((await send(postLead, { reportId, email: 'a@b.co', website: 'spam.example' })).status).toBe(200);
    expect(await query('SELECT * FROM leads')).toHaveLength(0);
    expect(mail).not.toHaveBeenCalled();
  });

  it('never sends one inbox more than three emails a day, whoever asks', async () => {
    const reportId = await newReport();
    for (let i = 0; i < 5; i++) await send(postLead, { reportId, email: 'victim@b.co' }, `10.0.0.${i}`);
    expect(mail).toHaveBeenCalledTimes(RULES.inbox.hits);
  });
});

describe('limits in the database', () => {
  it('counts per visitor, starts again in the next window and never stores the address', async () => {
    const start = Date.UTC(2026, 11, 23);
    for (let i = 0; i < RULES.lead.hits; i++) expect(await waitFor(RULES.lead, '1.2.3.4', start)).toBe(0);
    expect(await waitFor(RULES.lead, '1.2.3.4', start + 60_000)).toBe(3540);
    expect(await waitFor(RULES.lead, '5.6.7.8', start)).toBe(0);
    expect(await waitFor(RULES.lead, '1.2.3.4', start + 3_600_000)).toBe(0);
    expect(JSON.stringify(await query('SELECT * FROM rate_limits'))).not.toContain('1.2.3.4');
  });

  it('holds the daily budget even when many calls arrive at once', async () => {
    const day = Date.UTC(2026, 11, 23);
    const answers = await Promise.all(Array.from({ length: 30 }, () => reserveSpend(DAILY_CAP_USD / 10, day)));
    expect(answers.filter(Boolean).length).toBeLessThanOrEqual(10);
    expect(answers.filter(Boolean).length).toBeGreaterThanOrEqual(9);
    expect(await reserveSpend(DAILY_CAP_USD / 10, day + 86_400_000)).toBe(true);
  });
});
