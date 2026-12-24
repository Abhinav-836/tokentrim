import Link from 'next/link';
import { findModel } from '@/data/prices';
import { MODEL_TIERS } from '@/data/tiers';
import { tradeOff } from '@/lib/engine/downgrade';
import { CACHE_HIT_RATE, COMMITTED_DISCOUNT, ROUTED_SHARE } from '@/lib/engine/levers';
import type { LineResult, WorkloadReport } from '@/lib/engine/report';
import { money, percent, rupees, RUPEES_PER_DOLLAR } from '@/lib/format';
import { TASK_LABELS } from '@/lib/workload';
import { LEVER_NAMES, LeverChart } from './LeverChart';

const modelName = (id: string) => findModel(id)?.name ?? id;

function tierName(id: string): string {
  const tier = MODEL_TIERS[id];
  return tier ? `${tier[0]!.toUpperCase()}${tier.slice(1)} tier.` : 'No rating yet.';
}

interface Props {
  report: WorkloadReport;
  /** True on a public link, where the reader is not the person whose bill it is. */
  shared?: boolean;
  /** What comes between the headline numbers and the detail. */
  children?: React.ReactNode;
}

/** The report itself. Takes only the computed report, so a shared link renders the same thing. */
export function ReportView({ report, shared = false, children }: Props) {
  const saves = report.monthlySaving >= 0.01;
  return (
    <>
      <section className="headline" aria-labelledby="headline">
        <h1 id="headline">{shared ? (saves ? 'An LLM bill, trimmed' : 'An LLM bill that is already lean') : saves ? 'Your bill, trimmed' : 'Your bill is already lean'}</h1>
        <p className="figures">
          {saves && (
            <del>
              <span className="sr-only">Now </span>
              {money(report.currentMonthly)}
            </del>
          )}
          <ins>
            {saves && <span className="sr-only">It could be </span>}
            {money(report.optimisedMonthly)}
          </ins>
          <span className="per">a month</span>
        </p>
        {saves ? (
          <p className="summary">
            That is <strong>{money(report.monthlySaving)}</strong> less every month, or <strong>{money(report.annualSaving)}</strong> a
            year (about {rupees(report.annualSaving)}).
          </p>
        ) : (
          <p className="summary">These are the cheapest models that meet the quality bar, and no pricing lever applies.</p>
        )}
        {!shared && <Verdict report={report} />}
        <Link href="/" className={shared ? 'button' : 'link'}>
          {shared ? 'Check your own bill' : 'Change my workload'}
        </Link>
      </section>

      {saves && (
        <section className="sheet" aria-labelledby="levers">
          <h2 id="levers">Where the saving comes from</h2>
          <p className="hint">Each step is worked out on what the one before it left, so nothing is counted twice.</p>
          <LeverChart report={report} />
        </section>
      )}

      {children}

      <section aria-labelledby="lines">
        <h2 id="lines">Workload by workload</h2>
        {report.lines.map((line, i) => (
          <LineCard key={line.lineId} result={line} index={i} />
        ))}
      </section>

      <section className="assumptions" aria-labelledby="assumptions">
        <h2 id="assumptions">What these numbers assume</h2>
        <ul>
          <li>List prices from each provider&apos;s own page, without any discount you have already negotiated.</li>
          <li>{percent(CACHE_HIT_RATE)} of repeated input is read from cache. Slow or bursty traffic gets fewer hits.</li>
          <li>{percent(ROUTED_SHARE)} of requests are simple enough for a light model, where routing applies. Test this on your own traffic.</li>
          <li>The last {percent(COMMITTED_DISCOUNT)} needs a capacity commitment through Meterline. Every other step you can do yourself.</li>
          <li>Rupee amounts use ₹{RUPEES_PER_DOLLAR} to the dollar and are rounded.</li>
          <li>A model rating is a starting point. Run your own examples through a new model before you switch.</li>
        </ul>
      </section>
    </>
  );
}

function Verdict({ report }: { report: WorkloadReport }) {
  const committed = report.leverTotals.find(l => l.lever === 'committed')?.saving ?? 0;
  if (report.verdict === 'high') {
    return (
      <p className="verdict">
        {money(committed)} of this comes from committed capacity through Meterline. The other {money(report.monthlySaving - committed)} a
        month you can take yourself, starting with the largest step below.
      </p>
    );
  }
  if (report.verdict === 'low') {
    return <p className="verdict">Honestly, this is a small bill. The saving is probably not worth much of your engineering time right now.</p>;
  }
  return null;
}

function LineCard({ result, index }: { result: LineResult; index: number }) {
  const { line } = result;
  const switches = result.recommendedModelId !== result.currentModelId;
  const id = `line-${index}`;
  return (
    <article className="sheet result" aria-labelledby={id}>
      <div className="result-head">
        <div>
          <h3 id={id}>{line.label || `Workload ${index + 1}`}</h3>
          <p className="hint">
            {TASK_LABELS[line.taskType]}, {line.requestsPerMonth.toLocaleString('en-US')} requests a month
          </p>
        </div>
        <p className="result-saving">
          <strong>{money(result.monthlySaving)}</strong> saved a month
        </p>
      </div>

      <p className="switch">
        {switches ? (
          <>
            Move from <b>{modelName(result.currentModelId)}</b> to <b>{modelName(result.recommendedModelId)}</b>. {result.steps[0]!.note}
          </>
        ) : (
          <>
            Stay on <b>{modelName(result.currentModelId)}</b>. {result.steps[0]!.note}
          </>
        )}
      </p>

      {result.warnings.map(warning => (
        <p key={warning} className="warning">
          {warning}
        </p>
      ))}

      <div className="tables">
        <div className="scroll">
          <table>
            <caption>How {money(result.currentMonthly)} becomes {money(result.optimisedMonthly)}</caption>
            <tbody>
              {result.steps.map(step => (
                <tr key={step.lever} className={step.saving < 0.005 ? 'nothing' : undefined}>
                  <th scope="row">
                    {LEVER_NAMES[step.lever]}
                    <span className="hint">{step.lever === 'downgrade' ? '' : step.note}</span>
                  </th>
                  <td>{step.saving < 0.005 ? 'Nothing' : `−${money(step.saving)}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {result.topOptions.length > 0 && (
          <div className="scroll">
            <table>
              <caption>Top three alternatives that meet your bar, at list price</caption>
              <tbody>
                <tr>
                  <th scope="row">
                    {modelName(result.currentModelId)}
                    <span className="hint">What you use now. {tierName(result.currentModelId)}</span>
                  </th>
                  <td>{money(result.currentMonthly)}</td>
                </tr>
                {result.topOptions.map(({ model, monthly }) => (
                  <tr key={model.id}>
                    <th scope="row">
                      {model.name}
                      <span className="hint">
                        {tierName(model.id)} {tradeOff(result.currentModelId, model)}
                      </span>
                      <a className="hint" href={model.sourceUrl} rel="noreferrer" target="_blank">
                        Official price<span className="sr-only"> for {model.name}</span>
                      </a>
                    </th>
                    <td>{money(monthly)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </article>
  );
}
