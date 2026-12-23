import { randomBytes } from 'node:crypto';
import { analyseWorkload, type WorkloadReport } from '@/lib/engine/report';
import { MAX_LINES, parseDraft, restoreDrafts } from '@/lib/workload';
import type { WorkloadLine } from '@/lib/types';
import { query } from './db';

const ID = /^[\w-]{16}$/;

/** Reads form lines sent by a browser. Null unless every one of them is complete and valid. */
export function readWorkload(drafts: unknown): WorkloadLine[] | null {
  if (!Array.isArray(drafts) || drafts.length === 0 || drafts.length > MAX_LINES) return null;
  const lines = (restoreDrafts(JSON.stringify(drafts)) ?? []).flatMap(draft => parseDraft(draft).line ?? []);
  return lines.length === drafts.length ? lines : null;
}

/**
 * Saves a report and returns its public id. The numbers are worked out again here, so a link
 * can only show what the engine says. They are stored as they are today, so a later price
 * change does not alter a link someone has already sent.
 */
export async function saveReport(lines: WorkloadLine[]): Promise<string> {
  // A label is free text and may name the company, so it never leaves the visitor's browser.
  const report = analyseWorkload(lines.map((line, i) => ({ ...line, id: `line-${i + 1}`, label: '' })));
  const id = randomBytes(12).toString('base64url');
  await query('INSERT INTO reports (id, report, monthly_saving) VALUES ($1, $2, $3)', [id, JSON.stringify(report), report.monthlySaving]);
  return id;
}

export async function findReport(id: unknown): Promise<WorkloadReport | null> {
  if (typeof id !== 'string' || !ID.test(id)) return null;
  const rows = await query<{ report: WorkloadReport }>('SELECT report FROM reports WHERE id = $1', [id]);
  return rows[0]?.report ?? null;
}
