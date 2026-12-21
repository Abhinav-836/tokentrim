import { MODEL_PRICES } from '@/data/prices';
import type { ModelPrice, WorkloadLine } from '@/lib/types';
import { monthlyListCost } from './cost';
import { suggestDowngrade, type DowngradeOptions } from './downgrade';

const PER_MILLION = 1_000_000;

/**
 * Share of cacheable prefix tokens that are cache reads rather than cache writes.
 * Real hit rates depend on traffic (a cache entry lives ~5 minutes); 0.9 assumes steady
 * traffic and is stated on the results page. Writes are charged at the write price
 * (Anthropic) or the normal input price (everyone else).
 */
export const CACHE_HIT_RATE = 0.9;

/** Meterline's committed-capacity offer: a flat 20% off whatever is left after the other levers. */
export const COMMITTED_DISCOUNT = 0.2;

export type LeverId = 'downgrade' | 'caching' | 'batch' | 'committed';

/** Order the levers are applied in. Each one is measured on the cost left by the one before. */
export const LEVER_ORDER: readonly LeverId[] = ['downgrade', 'caching', 'batch', 'committed'];

export interface LeverStep {
  lever: LeverId;
  before: number;
  after: number;
  saving: number;
  /** Plain-English explanation, including why a lever saved nothing. */
  note: string;
}

export interface LineReport {
  lineId: string;
  currentModelId: string;
  recommendedModelId: string;
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySaving: number;
  steps: LeverStep[];
}

export interface LeverOptions extends DowngradeOptions {
  /** Include the committed-capacity discount (Meterline's own offer). Default true. */
  includeCommitted?: boolean;
}

/** Monthly cost of the line on `price`, optionally with prompt caching and/or batch pricing. */
export function costWith(
  line: WorkloadLine,
  price: ModelPrice,
  { caching, batch }: { caching: boolean; batch: boolean },
): number {
  const list = monthlyListCost(line, price); // also validates the line
  let inputCost = list.inputCost;

  if (caching && price.cachedInputPerM !== undefined && line.cacheablePrefixShare > 0) {
    const inputTokens = line.requestsPerMonth * line.avgInputTokens;
    const cacheable = inputTokens * line.cacheablePrefixShare;
    const uncached = inputTokens - cacheable;
    const writePrice = price.cacheWritePerM ?? price.inputPerM;
    inputCost =
      (uncached / PER_MILLION) * price.inputPerM +
      ((cacheable * CACHE_HIT_RATE) / PER_MILLION) * price.cachedInputPerM +
      ((cacheable * (1 - CACHE_HIT_RATE)) / PER_MILLION) * writePrice;
  }

  let total = inputCost + list.outputCost;

  if (batch && price.batchDiscount !== undefined && line.batchableShare > 0) {
    // Cost is the same per request, so the batchable share of requests is the same share of cost.
    total *= 1 - line.batchableShare * price.batchDiscount;
  }
  return total;
}

/**
 * All levers for one line, applied in LEVER_ORDER. Each step starts from the cost the previous
 * step left, so the savings add up exactly to (current - optimised) and nothing is counted twice.
 */
export function analyseLine(line: WorkloadLine, options: LeverOptions = {}): LineReport {
  const catalog = options.catalog ?? MODEL_PRICES;
  const current = catalog.find(m => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model "${line.modelId}"`);

  const steps: LeverStep[] = [];
  const push = (lever: LeverId, before: number, after: number, note: string) =>
    steps.push({ lever, before, after, saving: before - after, note });

  // 1. Cheapest model that still meets the quality need.
  const currentMonthly = monthlyListCost(line, current).total;
  const downgrade = suggestDowngrade(line, options);
  const model = downgrade ? catalog.find(m => m.id === downgrade.toModelId)! : current;
  const afterDowngrade = monthlyListCost(line, model).total;
  push('downgrade', currentMonthly, afterDowngrade, downgrade ? downgrade.reason : 'Already the cheapest model that meets your quality need.');

  // 2. Prompt caching on the repeated prefix.
  const afterCaching = Math.min(afterDowngrade, costWith(line, model, { caching: true, batch: false }));
  push(
    'caching',
    afterDowngrade,
    afterCaching,
    model.cachedInputPerM === undefined
      ? `${model.name} has no prompt-caching price.`
      : line.cacheablePrefixShare === 0
        ? 'No repeated prefix entered, so caching saves nothing.'
        : `${Math.round(line.cacheablePrefixShare * 100)}% of input is a repeated prefix; assumes ${Math.round(CACHE_HIT_RATE * 100)}% of it is read from cache.`,
  );

  // 3. Batch pricing for requests that can wait.
  const afterBatch = Math.min(afterCaching, costWith(line, model, { caching: afterCaching < afterDowngrade, batch: true }));
  push(
    'batch',
    afterCaching,
    afterBatch,
    model.batchDiscount === undefined
      ? `${model.name} has no batch API.`
      : line.batchableShare === 0
        ? 'No requests marked as able to wait, so batch saves nothing.'
        : `${Math.round(line.batchableShare * 100)}% of requests can wait up to 24 h at ${Math.round(model.batchDiscount * 100)}% off.`,
  );

  // 4. Committed capacity on what is left.
  const includeCommitted = options.includeCommitted ?? true;
  const afterCommitted = includeCommitted ? afterBatch * (1 - COMMITTED_DISCOUNT) : afterBatch;
  push('committed', afterBatch, afterCommitted, includeCommitted ? `Flat ${COMMITTED_DISCOUNT * 100}% off the remaining spend with committed capacity.` : 'Not included.');

  return {
    lineId: line.id,
    currentModelId: current.id,
    recommendedModelId: model.id,
    currentMonthly,
    optimisedMonthly: afterCommitted,
    monthlySaving: currentMonthly - afterCommitted,
    steps,
  };
}
