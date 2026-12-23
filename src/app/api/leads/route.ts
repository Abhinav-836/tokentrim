import { databaseIsOn } from '@/lib/server/db';
import { emailReport } from '@/lib/server/email';
import { readLead, saveLead } from '@/lib/server/leads';
import { RULES, visitorOf, waitFor } from '@/lib/server/limits';
import { findReport } from '@/lib/server/reports';
import { isCrossSite, readObject } from '@/lib/server/request';
import { siteUrl } from '@/lib/site';
import type { ShareProblem } from '@/lib/share-problems';

export const maxDuration = 15;

/** Stores who wants what about a saved report, then emails them the link. */
export async function POST(request: Request): Promise<Response> {
  if (!databaseIsOn()) return problem('off', 503);
  if (isCrossSite(request)) return problem('failed', 403);

  const body = await readObject(request, 4_000);
  // People never see this field. A script that fills in everything gets a polite nothing.
  if (typeof body?.website === 'string' && body.website !== '') return Response.json({ emailed: true });
  const lead = body && readLead(body);
  if (!lead) return problem('bad_email', 400);

  try {
    if ((await waitFor(RULES.lead, visitorOf(request))) > 0) return problem('too_many', 429);
    const reportId = body.reportId;
    const report = await findReport(reportId);
    if (!report || typeof reportId !== 'string') return problem('no_report', 404);

    await saveLead(reportId, lead);
    const inboxIsFull = (await waitFor(RULES.inbox, lead.email)) > 0;
    const emailed = !inboxIsFull && (await emailReport(lead, report, new URL(`/r/${reportId}`, siteUrl()).href));
    return Response.json({ emailed });
  } catch (error) {
    console.error('saving a lead failed:', error instanceof Error ? error.message : 'unknown');
    return problem('failed', 500);
  }
}

function problem(code: ShareProblem, status: number): Response {
  return Response.json({ problem: code }, { status });
}
