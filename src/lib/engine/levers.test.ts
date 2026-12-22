import { describe, expect, it } from 'vitest';
import { analyseLine, costWith, routingTarget, CACHE_HIT_RATE, LEVER_ORDER, ROUTED_SHARE } from './levers';
import { findModel, MODEL_PRICES } from '@/data/prices';
import type { WorkloadLine } from '@/lib/types';

const line = (overrides: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: 'l1',
  label: 'Support chat',
  modelId: 'anthropic/claude-sonnet-5-5',
  requestsPerMonth: 100_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 200,
  taskType: 'chat',
  quality: 'frontier', // keeps the model fixed so each lever can be checked alone
  cacheablePrefixShare: 0,
  batchableShare: 0,
  ...overrides,
});

const sonnet = findModel('anthropic/claude-sonnet-5-5')!;

describe('caching lever', () => {
  it('prices the cached prefix at the read price and the cache misses at the write price', () => {
    // 100M input tokens, half cacheable. Uncached 50M x $2 = $100.
    // Cacheable 50M: 90% reads x $0.10 = $4.50, 10% writes x $2.50 = $12.50. Output 20M x $10 = $200.
    const cost = costWith(line({ cacheablePrefixShare: 0.5 }), sonnet, { caching: true, batch: false });
    expect(CACHE_HIT_RATE).toBe(0.9);
    expect(cost).toBeCloseTo(100 + 4.5 + 12.5 + 200, 6);
  });

  it('saves nothing on a model without a cache price', () => {
    const ministral = findModel('mistral/ministral-3-8b')!;
    const l = line({ modelId: ministral.id, cacheablePrefixShare: 0.8 });
    expect(costWith(l, ministral, { caching: true, batch: false })).toBeCloseTo(costWith(l, ministral, { caching: false, batch: false }), 9);
  });
});

describe('batch lever', () => {
  it('discounts only the share of requests that can wait', () => {
    // List $400 (100M input x $2 + 20M output x $10). 40% batchable at 50% off = 20% off.
    const cost = costWith(line({ batchableShare: 0.4 }), sonnet, { caching: false, batch: true });
    expect(cost).toBeCloseTo(400 * 0.8, 6);
  });

  it('saves nothing on a provider without a batch API', () => {
    const r = analyseLine(line({ modelId: 'deepseek/deepseek-v4-pro', quality: 'good_enough', taskType: 'chat', batchableShare: 1 }), { sameProviderOnly: true, catalog: MODEL_PRICES.filter(m => m.provider === 'deepseek') });
    const batch = r.steps.find(s => s.lever === 'batch')!;
    expect(batch.saving).toBe(0);
    expect(batch.note).toContain('no batch API');
  });
});

describe('routing lever', () => {
  const terra = line({ modelId: 'openai/gpt-6.1-terra', quality: 'good_enough' });

  it('moves the assumed simple share to a light model on the same provider', () => {
    // Terra: 100M x $1 + 20M x $5 = $200. GPT-6 Luna: 100M x $0.10 + 20M x $0.50 = $20.
    // 70% stays on Terra ($140), 30% goes to Luna ($6).
    const r = analyseLine(terra);
    expect(ROUTED_SHARE).toBe(0.3);
    expect(r.routedModelId).toBe('openai/gpt-6-luna');
    const routing = r.steps.find(s => s.lever === 'routing')!;
    expect(routing.before).toBeCloseTo(200, 6);
    expect(routing.after).toBeCloseTo(146, 6);
  });

  it('prices caching on each routed model separately, not on the main model alone', () => {
    // Half the input repeats. Terra: 50 + 45 x 0.05 + 5 x 1 + 100 = $157.25. Luna: 5 + 45 x 0.01 + 5 x 0.1 + 10 = $15.95.
    const r = analyseLine({ ...terra, cacheablePrefixShare: 0.5 });
    const caching = r.steps.find(s => s.lever === 'caching')!;
    expect(caching.after).toBeCloseTo(0.7 * 157.25 + 0.3 * 15.95, 6);
  });

  it('never routes work the user wants on frontier, or code and agents', () => {
    for (const l of [line(), line({ quality: 'good_enough', taskType: 'code_generation' }), line({ quality: 'cheapest', taskType: 'agentic' })]) {
      const r = analyseLine(l);
      expect(r.routedModelId).toBeNull();
      expect(r.steps.find(s => s.lever === 'routing')!.saving).toBe(0);
    }
  });

  it('says why when the model is already a light one', () => {
    const luna = findModel('openai/gpt-6-luna')!;
    expect(routingTarget(line({ quality: 'cheapest' }), luna).why).toContain('already a light model');
  });
});

describe('analyseLine (all levers together)', () => {
  it('applies the levers in a fixed, visible order', () => {
    expect(analyseLine(line()).steps.map(s => s.lever)).toEqual([...LEVER_ORDER]);
  });

  it('never double-counts: the steps add up exactly to the total saving', () => {
    for (const model of MODEL_PRICES) {
      for (const quality of ['frontier', 'good_enough', 'cheapest'] as const) {
        const r = analyseLine(line({ modelId: model.id, quality, cacheablePrefixShare: 0.6, batchableShare: 0.5 }));
        const sum = r.steps.reduce((acc, s) => acc + s.saving, 0);
        expect(sum).toBeCloseTo(r.currentMonthly - r.optimisedMonthly, 9);
        for (const s of r.steps) expect(s.saving).toBeGreaterThanOrEqual(0);
        expect(r.optimisedMonthly).toBeGreaterThan(0);
      }
    }
  });

  it('stacks caching and batch by multiplying, not by adding their separate savings', () => {
    const l = line({ cacheablePrefixShare: 0.5, batchableShare: 0.4 });
    const r = analyseLine(l, { includeCommitted: false });
    // Caching leaves $317; batch then takes 20% of that: $253.60. Adding the two separate savings would give $237.
    expect(r.optimisedMonthly).toBeCloseTo(317 * 0.8, 6);
  });

  it('takes the committed 20% from what is left, not from the original bill', () => {
    const r = analyseLine(line({ batchableShare: 0.4 }));
    const committed = r.steps.find(s => s.lever === 'committed')!;
    expect(committed.before).toBeCloseTo(320, 6);
    expect(committed.saving).toBeCloseTo(64, 6);
    expect(r.optimisedMonthly).toBeCloseTo(256, 6);
  });
});
