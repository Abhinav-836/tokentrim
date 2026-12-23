import type { Metadata } from 'next';
import { ResultsView } from '@/components/ResultsView';
import { databaseIsOn } from '@/lib/server/db';

export const metadata: Metadata = { title: 'Your LLM bill, checked', robots: { index: false } };

export default function ResultsPage() {
  return (
    <main className="page">
      <ResultsView sharing={databaseIsOn()} />
    </main>
  );
}
