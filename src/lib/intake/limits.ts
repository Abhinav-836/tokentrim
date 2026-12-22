/**
 * What one visitor, and all visitors together, may cost us. Counts are kept in memory for now,
 * so each server instance counts for itself; they move to the database with the saved reports.
 */
export const MAX_TEXT = 2000;
export const PER_VISITOR = { calls: 8, windowMs: 10 * 60_000 } as const;

/** The brief allows $5 a day. Stopping at $2 leaves room for a second instance counting separately. */
export const DAILY_CAP_USD = 2;

const visits = new Map<string, number[]>();
let spend = { day: '', usd: 0 };

/** Seconds until the visitor may try again, or 0 if this call is allowed (and counted). */
export function waitForVisitor(visitor: string, now = Date.now()): number {
  const recent = (visits.get(visitor) ?? []).filter(at => now - at < PER_VISITOR.windowMs);
  if (recent.length >= PER_VISITOR.calls) {
    visits.set(visitor, recent);
    return Math.ceil((recent[0]! + PER_VISITOR.windowMs - now) / 1000);
  }
  visits.set(visitor, [...recent, now]);
  if (visits.size > 5000) for (const [key, times] of visits) if (now - times.at(-1)! >= PER_VISITOR.windowMs) visits.delete(key);
  return 0;
}

/** Books the most a call can cost before it is made. False once the day's budget is used up. */
export function reserveSpend(usd: number, now = Date.now()): boolean {
  const day = new Date(now).toISOString().slice(0, 10);
  if (spend.day !== day) spend = { day, usd: 0 };
  if (spend.usd + usd > DAILY_CAP_USD) return false;
  spend.usd += usd;
  return true;
}

export function resetLimits(): void {
  visits.clear();
  spend = { day: '', usd: 0 };
}
