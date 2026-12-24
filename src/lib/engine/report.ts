import { MODEL_PRICES } from '@/data/prices';
import type { ModelPrice, WorkloadLine } from '@/lib/types';
import { qualifyingModels, type ModelOption } from './downgrade';
import { analyseLine, LEVER_ORDER, type LeverId, type LeverOptions, type LineReport } from './levers';

/** Above this monthly saving the results page offers a call with Meterline. */
export const HIGH_SAVING = 1_000;
/** Below this it says plainly that there is little to gain. */
export const LOW_SAVING = 50;

export interface LineResult extends LineReport {
  line: WorkloadLine;
  /** The three cheapest other models that meet the quality need, at list price. They may cost more than today's. */
  topOptions: ModelOption[];
  /** Things the numbers do not cover, e.g. prompts longer than the listed price allows. */
  warnings: string[];
}

export interface WorkloadReport {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySaving: number;
  annualSaving: number;
  /** Saving as a share of today's spend, 0..1. */
  savingShare: number;
  /** Saving per lever across all lines, in the order they are applied. */
  leverTotals: Array<{ lever: LeverId; before: number; after: number; saving: number }>;
  verdict: 'high' | 'normal' | 'low';
}

/** The whole report. Pure and deterministic: the same lines always give the same numbers. */
export function analyseWorkload(lines: readonly WorkloadLine[], options: LeverOptions = {}): WorkloadReport {
  if (lines.length === 0) throw new Error('A workload needs at least one line');

  const results: LineResult[] = lines.map(line => {
    const report = analyseLine(line, options);
    return { ...report, line, topOptions: qualifyingModels(line, options).slice(0, 3), warnings: promptLengthWarnings(line, report, options) };
  });

  const sum = (pick: (r: LineResult) => number) => results.reduce((total, r) => total + pick(r), 0);
  const currentMonthly = sum(r => r.currentMonthly);
  const optimisedMonthly = sum(r => r.optimisedMonthly);
  const monthlySaving = currentMonthly - optimisedMonthly;

  const leverTotals = LEVER_ORDER.map((lever, i) => {
    const before = sum(r => r.steps[i]!.before);
    const after = sum(r => r.steps[i]!.after);
    return { lever, before, after, saving: before - after };
  });

  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    monthlySaving,
    annualSaving: monthlySaving * 12,
    savingShare: currentMonthly === 0 ? 0 : monthlySaving / currentMonthly,
    leverTotals,
    verdict: monthlySaving > HIGH_SAVING ? 'high' : monthlySaving < LOW_SAVING ? 'low' : 'normal',
  };
}

function promptLengthWarnings(line: WorkloadLine, report: LineReport, options: LeverOptions): string[] {
  const catalog: readonly ModelPrice[] = options.catalog ?? MODEL_PRICES;
  const used = new Set([report.currentModelId, report.recommendedModelId, report.routedModelId]);
  return catalog
    .filter(m => used.has(m.id) && m.priceUpToInputTokens !== undefined && line.avgInputTokens > m.priceUpToInputTokens)
    .map(m => `${m.name} charges more for prompts over ${m.priceUpToInputTokens!.toLocaleString('en-US')} tokens. Yours average ${line.avgInputTokens.toLocaleString('en-US')}, so its real cost is higher than shown.`);
}
