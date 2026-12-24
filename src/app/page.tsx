import { WorkloadForm } from '@/components/WorkloadForm';
import { FAQ } from '@/data/faq';
import { intakeIsOn } from '@/lib/intake/ask-model';

export default function Home() {
  return (
    <main className="page">
      <div className="intro">
        <h1>Find out what your LLM bill should be.</h1>
        <p>
          Tell us which models you call and how often. See today&apos;s cost, cheaper models that meet your quality bar, and the discounts
          you are missing.
        </p>
        <p className="hint">For API bills. It does not cover subscriptions such as ChatGPT Plus or Claude Pro.</p>
      </div>
      <WorkloadForm plainEnglish={intakeIsOn()} />
      <section className="faq" aria-labelledby="faq">
        <h2 id="faq">Before you trust a number</h2>
        <dl>
          {FAQ.map(({ question, answer }) => (
            <div key={question}>
              <dt>{question}</dt>
              <dd>{answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
