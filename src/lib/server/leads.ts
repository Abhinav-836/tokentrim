import { SPEND_BANDS, type SpendBand } from '@/lib/lead-options';
import { query } from './db';

export interface Lead {
  email: string;
  company: string | null;
  role: string | null;
  spendBand: SpendBand | null;
  wantsCall: boolean;
  wantsPriceAlerts: boolean;
}

/** Null when there is no usable email address. Everything else is optional and trimmed to size. */
export function readLead(body: Record<string, unknown>): Lead | null {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(email)) return null;
  const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim().slice(0, 100) : null);
  return {
    email,
    company: text(body.company),
    role: text(body.role),
    spendBand: SPEND_BANDS.find(band => band === body.spendBand) ?? null,
    wantsCall: body.wantsCall === true,
    wantsPriceAlerts: body.wantsPriceAlerts === true,
  };
}

/** Asking twice about one report updates the first request. A wish already made is kept. */
export async function saveLead(reportId: string, lead: Lead): Promise<void> {
  await query(
    `INSERT INTO leads (report_id, email, company, role, spend_band, wants_call, wants_price_alerts)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (report_id, email) DO UPDATE SET
       company = COALESCE(EXCLUDED.company, leads.company),
       role = COALESCE(EXCLUDED.role, leads.role),
       spend_band = COALESCE(EXCLUDED.spend_band, leads.spend_band),
       wants_call = leads.wants_call OR EXCLUDED.wants_call,
       wants_price_alerts = leads.wants_price_alerts OR EXCLUDED.wants_price_alerts`,
    [reportId, lead.email, lead.company, lead.role, lead.spendBand, lead.wantsCall, lead.wantsPriceAlerts],
  );
}
