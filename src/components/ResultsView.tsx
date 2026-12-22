'use client';

import Link from 'next/link';
import { analyseWorkload } from '@/lib/engine/report';
import { useDrafts } from '@/lib/draft-store';
import { parseDraft } from '@/lib/workload';
import { ReportView } from './ReportView';

/** Works the report out in the browser from the saved form. Nothing is sent anywhere. */
export function ResultsView() {
  const drafts = useDrafts();
  if (!drafts) return <div className="form-placeholder" aria-hidden="true" />;

  const lines = drafts.map(d => parseDraft(d).line);
  const complete = lines.flatMap(line => (line ? [line] : []));
  if (complete.length === 0 || complete.length < lines.length) {
    return (
      <div className="intro">
        <h1>There is no finished workload yet.</h1>
        <p>Fill in requests and token counts for every workload, and your report appears here.</p>
        <Link href="/" className="button">
          Go to the form
        </Link>
      </div>
    );
  }
  return <ReportView report={analyseWorkload(complete)} />;
}
