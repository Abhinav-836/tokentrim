import { databaseIsOn } from '@/lib/server/db';
import { RULES, visitorOf, waitFor } from '@/lib/server/limits';
import { readWorkload, saveReport } from '@/lib/server/reports';
import { isCrossSite, readObject } from '@/lib/server/request';
import type { ShareProblem } from '@/lib/share-problems';

/** Form lines in, the id of a public report out. */
export async function POST(request: Request): Promise<Response> {
  if (!databaseIsOn()) return problem('off', 503);
  if (isCrossSite(request)) return problem('failed', 403);

  const lines = readWorkload((await readObject(request, 20_000))?.drafts);
  if (!lines) return problem('bad_workload', 400);

  try {
    if ((await waitFor(RULES.report, visitorOf(request))) > 0) return problem('too_many', 429);
    return Response.json({ id: await saveReport(lines) }, { status: 201 });
  } catch (error) {
    console.error('saving a report failed:', error instanceof Error ? error.message : 'unknown');
    return problem('failed', 500);
  }
}

function problem(code: ShareProblem, status: number): Response {
  return Response.json({ problem: code }, { status });
}
