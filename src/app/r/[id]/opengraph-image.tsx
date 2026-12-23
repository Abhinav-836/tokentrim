import { money } from '@/lib/format';
import { databaseIsOn } from '@/lib/server/db';
import { findReport } from '@/lib/server/reports';
import { IMAGE_SIZE, shareImage } from '@/lib/server/share-image';

export const size = IMAGE_SIZE;
export const contentType = 'image/png';
export const alt = 'An LLM bill before and after TokenTrim';

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const report = databaseIsOn() ? await findReport((await params).id) : null;
  if (!report) return new Response('Not found', { status: 404 });
  if (report.monthlySaving < 0.01) return shareImage({ after: `${money(report.currentMonthly)} a month`, line: 'This LLM bill is already lean.' });
  return shareImage({
    before: money(report.currentMonthly),
    after: money(report.optimisedMonthly),
    line: `a month. That is ${money(report.annualSaving)} less a year on LLM APIs.`,
  });
}
