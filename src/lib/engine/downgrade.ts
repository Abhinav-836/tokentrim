import { MODEL_PRICES } from '@/data/prices';
import { MODEL_TIERS, meetsTier, minimumTier } from '@/data/tiers';
import type { ModelPrice, Provider, WorkloadLine } from '@/lib/types';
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

/**
 * Lever 1: the cheapest model that still meets the quality the user asked for, for this task.
 * Prices are compared at list price for the same workload, so this step never mixes in caching or batch;
 * the later levers apply on top of whichever model this step picks.
 * Returns null when the current model is already the cheapest acceptable one.
 */
export function suggestDowngrade(line: WorkloadLine, options: DowngradeOptions = {}): DowngradeSuggestion | null {
  const catalog = options.catalog ?? MODEL_PRICES;
  const current = catalog.find(model => model.id === line.modelId);
  if (!current) throw new Error(`Unknown model "${line.modelId}"`);

  const required = minimumTier(line.taskType, line.quality);
  const currentMonthly = monthlyListCost(line, current).total;

  let best: { model: ModelPrice; monthly: number } | null = null;
  for (const candidate of catalog) {
    if (candidate.id === current.id) continue;
    if (options.sameProviderOnly && candidate.provider !== current.provider) continue;
    const tier = MODEL_TIERS[candidate.id];
    if (!tier || !meetsTier(tier, required)) continue; // unrated models are never suggested
    const monthly = monthlyListCost(line, candidate).total;
    if (monthly >= currentMonthly) continue;
    if (!best || monthly < best.monthly) best = { model: candidate, monthly };
  }

  if (!best) return null;
  return {
    fromModelId: current.id,
    toModelId: best.model.id,
    currentMonthly,
    newMonthly: best.monthly,
    monthlySaving: currentMonthly - best.monthly,
    reason: reasonText(current.provider, best.model, required),
  };
}

function reasonText(fromProvider: Provider, to: ModelPrice, required: string): string {
  const vendor = to.provider === fromProvider ? 'same provider' : `switches provider to ${to.provider}`;
  return `${to.name} is rated "${MODEL_TIERS[to.id]}" (you need at least "${required}" for this task) and costs less for the same workload; ${vendor}.`;
}
