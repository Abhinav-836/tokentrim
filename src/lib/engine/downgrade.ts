import { MODEL_PRICES } from '@/data/prices';
import { MODEL_TIERS, meetsTier, minimumTier } from '@/data/tiers';
import { PROVIDER_NAMES, type ModelPrice, type Provider, type QualityTier, type WorkloadLine } from '@/lib/types';
import { monthlyListCost } from './cost';

export interface DowngradeSuggestion {
  fromModelId: string;
  toModelId: string;
  currentMonthly: number;
  newMonthly: number;
  monthlySaving: number;
  /** Plain-English reason shown to the user. */
  reason: string;
}

export interface DowngradeOptions {
  /** Only suggest models from the provider the line already uses (no new vendor, no new contract). */
  sameProviderOnly?: boolean;
  /** Price list to search; defaults to the official prices in src/data. */
  catalog?: readonly ModelPrice[];
}

export interface ModelOption {
  model: ModelPrice;
  monthly: number;
}

/**
 * Every rated model that meets the quality need and costs less than the current one, cheapest first.
 * Prices are compared at list price for the same workload, so this never mixes in caching or batch.
 * The first entry is the downgrade suggestion; the results page shows the first three.
 */
export function rankOptions(line: WorkloadLine, options: DowngradeOptions = {}): ModelOption[] {
  const catalog = options.catalog ?? MODEL_PRICES;
  const current = catalog.find(model => model.id === line.modelId);
  if (!current) throw new Error(`Unknown model "${line.modelId}"`);

  const required = minimumTier(line.taskType, line.quality);
  const currentMonthly = monthlyListCost(line, current).total;

  return catalog
    .filter(candidate => {
      if (candidate.id === current.id) return false;
      if (options.sameProviderOnly && candidate.provider !== current.provider) return false;
      const tier = MODEL_TIERS[candidate.id];
      return tier !== undefined && meetsTier(tier, required); // unrated models are never suggested
    })
    .map(model => ({ model, monthly: monthlyListCost(line, model).total }))
    .filter(option => option.monthly < currentMonthly)
    .sort(
      (a, b) =>
        a.monthly - b.monthly ||
        // Same price: prefer the vendor they already have a contract and an API key with.
        Number(b.model.provider === current.provider) - Number(a.model.provider === current.provider),
    );
}

/**
 * Lever 1: the cheapest model that still meets the quality the user asked for, for this task.
 * The later levers apply on top of whichever model this step picks.
 * Returns null when the current model is already the cheapest acceptable one.
 */
export function suggestDowngrade(line: WorkloadLine, options: DowngradeOptions = {}): DowngradeSuggestion | null {
  const best = rankOptions(line, options)[0];
  if (!best) return null;
  const current = (options.catalog ?? MODEL_PRICES).find(model => model.id === line.modelId)!;
  const currentMonthly = monthlyListCost(line, current).total;
  return {
    fromModelId: current.id,
    toModelId: best.model.id,
    currentMonthly,
    newMonthly: best.monthly,
    monthlySaving: currentMonthly - best.monthly,
    reason: reasonText(current.provider, best.model, minimumTier(line.taskType, line.quality)),
  };
}

function reasonText(fromProvider: Provider, to: ModelPrice, required: QualityTier): string {
  const tier = MODEL_TIERS[to.id]!;
  const rating = tier === required ? `rated ${tier}, which is the level you need` : `rated ${tier}, above the ${required} level you need`;
  const vendor = to.provider === fromProvider ? 'Same provider, so no new contract.' : `This means moving to ${PROVIDER_NAMES[to.provider]}.`;
  return `${to.name} is ${rating}, and no other qualifying model is cheaper for your token mix. ${vendor}`;
}
