import { describe, expect, it } from 'vitest';
import { monthlyListCost } from './cost';
import type { ModelPrice, WorkloadLine } from '@/lib/types';

// Made-up test prices: real prices live in src/data and PRICING_SOURCES.md.
const testModel: ModelPrice = {
  id: 'test/model',
  provider: 'openai',
  name: 'Test model',
  size: 'mid',
  inputPerM: 2,
  outputPerM: 8,
  sourceUrl: 'https://example.com/pricing',
  checkedOn: '2026-12-19',
};

const line = (overrides: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: 'l1',
  label: 'Support chat',
  modelId: 'test/model',
  requestsPerMonth: 40_000,
  avgInputTokens: 1_500,
  avgOutputTokens: 300,
  taskType: 'chat',
  quality: 'good_enough',
  cacheablePrefixShare: 0,
  batchableShare: 0,
  ...overrides,
});

describe('monthlyListCost', () => {
  it('prices input and output tokens separately per million', () => {
    // 40k * 1,500 = 60M input tokens * $2 = $120; 40k * 300 = 12M output * $8 = $96
    const cost = monthlyListCost(line(), testModel);
    expect(cost.inputCost).toBeCloseTo(120, 6);
    expect(cost.outputCost).toBeCloseTo(96, 6);
    expect(cost.total).toBeCloseTo(216, 6);
  });

  it('is zero when there are no requests', () => {
    expect(monthlyListCost(line({ requestsPerMonth: 0 }), testModel).total).toBe(0);
  });

  it('rejects negative or impossible input instead of inventing a number', () => {
    expect(() => monthlyListCost(line({ requestsPerMonth: -1 }), testModel)).toThrow(RangeError);
    expect(() => monthlyListCost(line({ avgInputTokens: Number.NaN }), testModel)).toThrow(RangeError);
    expect(() => monthlyListCost(line({ cacheablePrefixShare: 1.2 }), testModel)).toThrow(RangeError);
  });
});
