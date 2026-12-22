import type { LeverId } from '@/lib/engine/levers';
import type { WorkloadReport } from '@/lib/engine/report';
import { money, percent } from '@/lib/format';

export const LEVER_NAMES: Readonly<Record<LeverId, string>> = {
  downgrade: 'Cheaper model',
  routing: 'Routing simple requests',
  caching: 'Prompt caching',
  batch: 'Batch pricing',
  committed: 'Committed capacity',
};

/**
 * A waterfall: the bill starts full width and each lever removes a slice from the right end.
 * Plain HTML, one row per step with its amount in text, so it reads the same without the bars.
 */
export function LeverChart({ report }: { report: WorkloadReport }) {
  const full = report.currentMonthly || 1;
  const width = (value: number) => `${(value / full) * 100}%`;
  return (
    <ol className="chart">
      <li>
        <span className="chart-label">Today</span>
        <span className="chart-track" aria-hidden="true">
          <span className="bar-left" style={{ width: '100%' }} />
        </span>
        <span className="chart-value">{money(report.currentMonthly)}</span>
      </li>
      {report.leverTotals.map(({ lever, after, saving }) => (
        <li key={lever} title={`${LEVER_NAMES[lever]}: ${money(saving)}, ${percent(saving / full)} of today's bill`}>
          <span className="chart-label">{LEVER_NAMES[lever]}</span>
          <span className="chart-track" aria-hidden="true">
            <span className="bar-left" style={{ width: width(after) }} />
            {saving >= 0.005 && <span className="bar-cut" style={{ width: width(saving) }} />}
          </span>
          <span className="chart-value">{saving < 0.005 ? 'Nothing' : `−${money(saving)}`}</span>
        </li>
      ))}
      <li className="chart-total">
        <span className="chart-label">After every step</span>
        <span className="chart-track" aria-hidden="true">
          <span className="bar-left" style={{ width: width(report.optimisedMonthly) }} />
        </span>
        <span className="chart-value">{money(report.optimisedMonthly)}</span>
      </li>
    </ol>
  );
}
