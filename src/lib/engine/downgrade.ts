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

/** The qualifying models that cost less than the current one, cheapest first. The first is the suggestion. */
export function rankOptions(line: WorkloadLine, options: DowngradeOptions = {}): ModelOption[] {
  const qualifying = qualifyingModels(line, options);
  const current = (options.catalog ?? MODEL_PRICES).find(model => model.id === line.modelId)!;
  const currentMonthly = monthlyListCost(line, current).total;
  return qualifying.filter(option => option.monthly < currentMonthly);
}

/**
 * Every other rated model that meets the quality need, cheapest first, even if it costs more than
 * the current one. Prices are compared at list price for the same workload, so this never mixes in
 * caching or batch. The results page compares the first three.
 */
export function qualifyingModels(line: WorkloadLine, options: DowngradeOptions = {}): ModelOption[] {
  const catalog = options.catalog ?? MODEL_PRICES;
  const current = catalog.find(model => model.id === line.modelId);
  if (!current) throw new Error(`Unknown model "${line.modelId}"`);

  const required = minimumTier(line.taskType, line.quality);

  return catalog
    .filter(candidate => {
      if (candidate.id === current.id) return false;
      if (options.sameProviderOnly && candidate.provider !== current.provider) return false;
      const tier = MODEL_TIERS[candidate.id];
      return tier !== undefined && meetsTier(tier, required); // unrated models are never suggested
    })
    .map(model => ({ model, monthly: monthlyListCost(line, model).total }))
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

/** What choosing this model means compared with the current one, apart from the price. */
export function tradeOff(currentModelId: string, option: ModelPrice): string {
  const tier = MODEL_TIERS[option.id];
  const currentTier = MODEL_TIERS[currentModelId];
  const isStepDown = tier !== undefined && currentTier !== undefined && tier !== currentTier && !meetsTier(tier, currentTier);
  const quality = isStepDown ? 'a step below what you use, so test it first' : 'no step down in rating';
  const sameProvider = currentModelId.startsWith(`${option.provider}/`);
  return `${sameProvider ? 'Same provider' : `New contract and key with ${PROVIDER_NAMES[option.provider]}`}, ${quality}.`;
}

function reasonText(fromProvider: Provider, to: ModelPrice, required: QualityTier): string {
  const tier = MODEL_TIERS[to.id]!;
  const rating = tier === required ? `rated ${tier}, which is the level you need` : `rated ${tier}, above the ${required} level you need`;
  const vendor = to.provider === fromProvider ? 'Same provider, so no new contract.' : `This means moving to ${PROVIDER_NAMES[to.provider]}.`;
  return `${to.name} is ${rating}, and no other qualifying model is cheaper for your token mix. ${vendor}`;
}
