import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ReportView } from '@/components/ReportView';
import { money } from '@/lib/format';
import { databaseIsOn } from '@/lib/server/db';
import { findReport } from '@/lib/server/reports';

type Props = { params: Promise<{ id: string }> };

const load = cache(async (id: string) => (databaseIsOn() ? findReport(id) : null));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const report = await load((await params).id);
  if (!report) return { title: 'Report not found' };
  const title =
    report.monthlySaving >= 0.01
      ? `This LLM bill could be ${money(report.annualSaving)} a year lower`
      : `This ${money(report.currentMonthly)} LLM bill is already lean`;
  const description = `From ${money(report.currentMonthly)} to ${money(report.optimisedMonthly)} a month, step by step. Check your own bill free, no login.`;
  // Kept out of search engines: whoever saved it chose who gets the link.
  return { title, description, openGraph: { title, description }, twitter: { card: 'summary_large_image', title, description }, robots: { index: false } };
}

export default async function SharedReport({ params }: Props) {
  const report = await load((await params).id);
  if (!report) notFound();
  return (
    <main className="page">
      <ReportView report={report} shared />
    </main>
  );
}
