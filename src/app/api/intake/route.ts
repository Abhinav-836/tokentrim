import { askModel, DailyCapError, intakeIsOn } from '@/lib/intake/ask-model';
import { MAX_TEXT, waitForVisitor } from '@/lib/intake/limits';
import { readReply } from '@/lib/intake/reply';
import type { IntakeProblem } from '@/lib/intake/problems';

export const maxDuration = 20;

/** Plain English in, form lines out. Any failure is a short code; the form below keeps working. */
export async function POST(request: Request): Promise<Response> {
  if (!intakeIsOn()) return problem('off', 503);
  if (request.headers.get('sec-fetch-site') === 'cross-site') return problem('failed', 403);

  const text = await readText(request);
  if (text === null || text.length < 15) return problem('too_short', 400);
  if (text.length > MAX_TEXT) return problem('too_long', 413);

  // Vercel sets this header itself, so a visitor cannot choose their own address.
  const visitor = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const wait = waitForVisitor(visitor);
  if (wait > 0) return problem('too_many', 429, { 'Retry-After': String(wait) });

  try {
    const lines = readReply(await askModel(text), text);
    return lines.length > 0 ? Response.json({ lines }) : problem('nothing_found', 422);
  } catch (error) {
    if (error instanceof DailyCapError) return problem('daily_cap', 503);
    // The reason only, never the visitor's text.
    console.error('intake failed:', error instanceof Error ? error.message : 'unknown');
    return problem('failed', 502);
  }
}

async function readText(request: Request): Promise<string | null> {
  // Four bytes is the most one character can take, plus room for the JSON around it.
  if (Number(request.headers.get('content-length') ?? 0) > MAX_TEXT * 6 + 100) return 'x'.repeat(MAX_TEXT + 1);
  try {
    const body: unknown = await request.json();
    const text = typeof body === 'object' && body !== null && 'text' in body ? body.text : null;
    return typeof text === 'string' ? text.trim() : null;
  } catch {
    return null;
  }
}

function problem(code: IntakeProblem, status: number, headers?: HeadersInit): Response {
  return Response.json({ problem: code }, { status, headers });
}
