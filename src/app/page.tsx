import { WorkloadForm } from '@/components/WorkloadForm';
import { intakeIsOn } from '@/lib/intake/ask-model';

export default function Home() {
  return (
    <main className="page">
      <div className="intro">
        <h1>Find out what your LLM bill should be.</h1>
        <p>
          Tell us which models you call and how often. You get today&apos;s cost, the cheaper models that still meet your quality
          bar, and what caching, batching and routing would take off.
        </p>
      </div>
      <WorkloadForm plainEnglish={intakeIsOn()} />
    </main>
  );
}
