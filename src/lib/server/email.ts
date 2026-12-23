import type { WorkloadReport } from '@/lib/engine/report';
import { money } from '@/lib/format';
import type { Lead } from './leads';

/**
 * Sends the report link through Resend. Returns false instead of throwing: the lead is already
 * saved and the visitor has the link on screen, so a mail problem must not look like a failure.
 */
export async function emailReport(lead: Lead, report: WorkloadReport, link: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return false;
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM?.trim() || 'TokenTrim <onboarding@resend.dev>',
        to: [lead.email],
        ...writeEmail(lead, report, link),
      }),
      signal: AbortSignal.timeout(6_000),
    });
    if (!response.ok) console.error('email failed: HTTP', response.status);
    return response.ok;
  } catch (error) {
    console.error('email failed:', error instanceof Error ? error.name : 'unknown');
    return false;
  }
}

/** Only our own words, numbers and link. Nothing the visitor typed goes into the message. */
export function writeEmail(lead: Lead, report: WorkloadReport, link: string): { subject: string; text: string } {
  const saves = report.monthlySaving >= 0.01;
  const lines = [
    saves
      ? `You spend ${money(report.currentMonthly)} a month on LLM APIs. It could be ${money(report.optimisedMonthly)}, which is ${money(report.annualSaving)} less a year.`
      : `You spend ${money(report.currentMonthly)} a month on LLM APIs, and we found nothing cheaper that meets your quality bar.`,
    `Your full report: ${link}`,
    lead.wantsCall && 'You asked for a call with Meterline about committed capacity. Reply to this email with two times that suit you.',
    lead.wantsPriceAlerts && 'We will write again when a price change beats what you pay now.',
    'Anyone with the link can open the report. It does not show your email or company.',
    'You get this because someone entered this address on TokenTrim. If it was not you, ignore it.',
  ];
  return {
    subject: saves ? `Your LLM bill could be ${money(report.monthlySaving)} a month lower` : 'Your LLM bill is already lean',
    text: lines.filter(Boolean).join('\n\n'),
  };
}
