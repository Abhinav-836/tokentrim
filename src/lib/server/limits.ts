import { createHmac } from 'node:crypto';
import { databaseIsOn, query } from './db';

/**
 * What one visitor, and all visitors together, may cost us. Counted in the database, so every
 * server instance sees the same numbers. Without a database they are counted in memory instead.
 */
export interface Rule {
  name: string;
  hits: number;
  windowSeconds: number;
}

export const RULES = {
  intake: { name: 'intake', hits: 8, windowSeconds: 600 },
  report: { name: 'report', hits: 20, windowSeconds: 3600 },
  lead: { name: 'lead', hits: 5, windowSeconds: 3600 },
  /** Per email address, not per visitor: nobody can use us to fill someone else's inbox. */
  inbox: { name: 'inbox', hits: 3, windowSeconds: 86_400 },
} as const satisfies Record<string, Rule>;

/** The brief allows $5 a day. $2 leaves room for a wrong price or a second key. */
export const DAILY_CAP_USD = 2;

const memory = { hits: new Map<string, { window: number; hits: number }>(), day: '', usd: 0 };

/** Seconds until this visitor may try again, or 0 if the call is allowed (and counted). */
export async function waitFor(rule: Rule, who: string, now = Date.now()): Promise<number> {
  const length = rule.windowSeconds * 1000;
  const window = Math.floor(now / length) * length;
  const hits = await count(`${rule.name}:${fingerprint(who)}`, window);
  return hits > rule.hits ? Math.max(1, Math.ceil((window + length - now) / 1000)) : 0;
}

async function count(key: string, window: number): Promise<number> {
  if (!databaseIsOn()) {
    const seen = memory.hits.get(key);
    const hits = seen?.window === window ? seen.hits + 1 : 1;
    if (memory.hits.size > 5000) memory.hits.clear();
    memory.hits.set(key, { window, hits });
    return hits;
  }
  // One statement, so two requests at the same moment cannot both read the old count.
  const rows = await query<{ hits: number }>(
    `INSERT INTO rate_limits (key, window_start, hits) VALUES ($1, $2, 1)
     ON CONFLICT (key) DO UPDATE SET
       hits = CASE WHEN rate_limits.window_start = EXCLUDED.window_start THEN rate_limits.hits + 1 ELSE 1 END,
       window_start = EXCLUDED.window_start
     RETURNING hits`,
    [key, new Date(window).toISOString()],
  );
  return rows[0]!.hits;
}

/** Books the most a call can cost before it is made. False once the day's budget is used up. */
export async function reserveSpend(usd: number, now = Date.now()): Promise<boolean> {
  const day = new Date(now).toISOString().slice(0, 10);
  if (!databaseIsOn()) {
    if (memory.day !== day) Object.assign(memory, { day, usd: 0 });
    if (memory.usd + usd > DAILY_CAP_USD) return false;
    memory.usd += usd;
    return true;
  }
  const rows = await query(
    `INSERT INTO llm_spend (day, usd) VALUES ($1, $2)
     ON CONFLICT (day) DO UPDATE SET usd = llm_spend.usd + EXCLUDED.usd WHERE llm_spend.usd + EXCLUDED.usd <= $3
     RETURNING usd`,
    [day, usd, DAILY_CAP_USD],
  );
  return rows.length > 0;
}

/** Vercel sets this header itself, so a visitor cannot choose their own address. */
export function visitorOf(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

/** Keyed with a secret we already hold, so a leaked table does not give away anyone's address. */
function fingerprint(who: string): string {
  return createHmac('sha256', process.env.DATABASE_URL ?? 'local').update(who).digest('base64url').slice(0, 22);
}

export function resetMemoryLimits(): void {
  memory.hits.clear();
  Object.assign(memory, { day: '', usd: 0 });
}
