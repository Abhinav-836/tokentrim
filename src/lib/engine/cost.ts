import type { ModelPrice, WorkloadLine } from '@/lib/types';

const PER_MILLION = 1_000_000;

export interface LineCost {
  inputCost: number;
  outputCost: number;
  total: number;
}

/**
 * Monthly cost of one workload line at list price: no caching, no batch, no discounts.
 * This is the "what you spend today" number every saving is measured against.
 */
export function monthlyListCost(line: WorkloadLine, price: ModelPrice): LineCost {
  assertValidLine(line);
  const inputTokens = line.requestsPerMonth * line.avgInputTokens;
  const outputTokens = line.requestsPerMonth * line.avgOutputTokens;
  const inputCost = (inputTokens / PER_MILLION) * price.inputPerM;
  const outputCost = (outputTokens / PER_MILLION) * price.outputPerM;
  return { inputCost, outputCost, total: inputCost + outputCost };
}

/** Rejects values a user could type but that make no sense, so bad input never becomes a fake saving. */
export function assertValidLine(line: WorkloadLine): void {
  const counts: Array<[string, number]> = [
    ['requestsPerMonth', line.requestsPerMonth],
    ['avgInputTokens', line.avgInputTokens],
    ['avgOutputTokens', line.avgOutputTokens],
  ];
  for (const [name, value] of counts) {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError(`${name} must be a number >= 0 (got ${value})`);
    }
  }
  const shares: Array<[string, number]> = [
    ['cacheablePrefixShare', line.cacheablePrefixShare],
    ['batchableShare', line.batchableShare],
  ];
  for (const [name, value] of shares) {
    if (!Number.isFinite(value) || value < 0 || value > 1) {
      throw new RangeError(`${name} must be between 0 and 1 (got ${value})`);
    }
  }
}
