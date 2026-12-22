import { MODEL_PRICES } from '@/data/prices';
import { MODEL_TIERS, isHardTask } from '@/data/tiers';
import type { ModelPrice, WorkloadLine } from '@/lib/types';
import { monthlyListCost } from './cost';
import { suggestDowngrade, type DowngradeOptions } from './downgrade';

const PER_MILLION = 1_000_000;

/**
 * Share of cacheable prefix tokens that are cache reads rather than cache writes.
 * Real hit rates depend on traffic (a cache entry lives ~5 minutes); 0.9 assumes steady
 * traffic and is stated on the results page. Writes are charged at the write price
 * where there is one (Anthropic, Gemini 4) or the normal input price (everyone else).
 */
export const CACHE_HIT_RATE = 0.9;

/**
 * Share of requests assumed simple enough for a light model when routing is possible.
 * There is no way to know the real figure without seeing traffic, so this is deliberately
 * low, stated on the results page, and never used for code, agents or "must stay frontier".
 */
export const ROUTED_SHARE = 0.3;

/** Meterline's committed-capacity offer: a flat 20% off whatever is left after the other levers. */
export const COMMITTED_DISCOUNT = 0.2;

export type LeverId = 'downgrade' | 'routing' | 'caching' | 'batch' | 'committed';

/** Order the levers are applied in. Each one is measured on the cost left by the one before. */
export const LEVER_ORDER: readonly LeverId[] = ['downgrade', 'routing', 'caching', 'batch', 'committed'];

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
  /** Light model the simple requests go to, when routing applies. */
  routedModelId: string | null;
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
 * The light model that simple requests could go to, or null with the reason why not.
 * Stays with the provider of the main model: a router that spans two vendors is a much
 * bigger project than one that picks between two models on the same API key.
 */
export function routingTarget(
  line: WorkloadLine,
  model: ModelPrice,
  catalog: readonly ModelPrice[] = MODEL_PRICES,
): { target: ModelPrice | null; why: string } {
  if (line.quality === 'frontier') return { target: null, why: 'You asked for every request to stay on a frontier model.' };
  if (isHardTask(line.taskType)) return { target: null, why: 'Code and agent work is not split, because a light model fails too often on it.' };
  if (MODEL_TIERS[model.id] === 'light') return { target: null, why: `${model.name} is already a light model, so there is nothing cheaper worth routing to.` };

  const mainCost = monthlyListCost(line, model).total;
  let target: ModelPrice | null = null;
  let best = mainCost;
  for (const candidate of catalog) {
    if (candidate.provider !== model.provider || MODEL_TIERS[candidate.id] !== 'light') continue;
    const cost = monthlyListCost(line, candidate).total;
    if (cost < best) {
      best = cost;
      target = candidate;
    }
  }
  return target
    ? { target, why: '' }
    : { target: null, why: `No cheaper light model on the same provider as ${model.name}.` };
}

const percent = (share: number) => `${Math.round(share * 100)}%`;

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
  push('downgrade', currentMonthly, afterDowngrade, downgrade ? downgrade.reason : `${current.name} is already the cheapest model that meets your quality need.`);

  // 2. Send the simple share of requests to a light model. From here on the line is a mix of
  //    models, and every later lever is priced per model with that model's own rates.
  const { target, why } = routingTarget(line, model, catalog);
  const mix = target
    ? [{ price: model, share: 1 - ROUTED_SHARE }, { price: target, share: ROUTED_SHARE }]
    : [{ price: model, share: 1 }];
  const mixCost = (levers: { caching: boolean; batch: boolean }) =>
    mix.reduce((sum, { price, share }) => {
      const plain = costWith(line, price, { caching: false, batch: levers.batch });
      // Caching with few hits can cost more than it saves (write surcharge), so it is only used where it helps.
      const cost = levers.caching ? Math.min(plain, costWith(line, price, levers)) : plain;
      return sum + share * cost;
    }, 0);
  const afterRouting = mixCost({ caching: false, batch: false });
  push(
    'routing',
    afterDowngrade,
    afterRouting,
    target ? `Assumes ${percent(ROUTED_SHARE)} of requests are simple enough for ${target.name}; the rest stay on ${model.name}.` : why,
  );

  // 3. Prompt caching on the repeated prefix.
  const afterCaching = mixCost({ caching: true, batch: false });
  push(
    'caching',
    afterRouting,
    afterCaching,
    model.cachedInputPerM === undefined
      ? `${model.name} has no prompt-caching price.`
      : line.cacheablePrefixShare === 0
        ? 'You entered no repeated prefix, so caching saves nothing.'
        : `${percent(line.cacheablePrefixShare)} of your input repeats; assumes ${percent(CACHE_HIT_RATE)} of that is read from cache.`,
  );

  // 4. Batch pricing for requests that can wait.
  const afterBatch = mixCost({ caching: true, batch: true });
  push(
    'batch',
    afterCaching,
    afterBatch,
    model.batchDiscount === undefined
      ? `${model.name} has no batch API.`
      : line.batchableShare === 0
        ? 'You marked no requests as able to wait, so batch saves nothing.'
        : `${percent(line.batchableShare)} of requests can wait up to 24 hours, at ${percent(model.batchDiscount)} off.`,
  );

  // 5. Committed capacity on what is left.
  const includeCommitted = options.includeCommitted ?? true;
  const afterCommitted = includeCommitted ? afterBatch * (1 - COMMITTED_DISCOUNT) : afterBatch;
  push('committed', afterBatch, afterCommitted, includeCommitted ? `A flat ${percent(COMMITTED_DISCOUNT)} off what is left, for committing to capacity through Meterline.` : 'Not included.');

  return {
    lineId: line.id,
    currentModelId: current.id,
    recommendedModelId: model.id,
    routedModelId: target?.id ?? null,
    currentMonthly,
    optimisedMonthly: afterCommitted,
    monthlySaving: currentMonthly - afterCommitted,
    steps,
  };
}
