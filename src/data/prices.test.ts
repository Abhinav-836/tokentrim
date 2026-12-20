import { describe, expect, it } from 'vitest';
import { MODEL_PRICES } from './prices';
import { MODEL_TIERS } from './tiers';
import { PROVIDERS } from '@/lib/types';

describe('price data', () => {
  it('covers all six providers', () => {
    for (const provider of PROVIDERS) {
      expect(MODEL_PRICES.some(m => m.provider === provider)).toBe(true);
    }
  });

  it('has a source URL, a check date and sane numbers for every model', () => {
    const ids = new Set<string>();
    for (const m of MODEL_PRICES) {
      expect(ids.has(m.id)).toBe(false);
      ids.add(m.id);
      expect(m.sourceUrl).toMatch(/^https:\/\//);
      expect(m.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(m.inputPerM).toBeGreaterThan(0);
      expect(m.outputPerM).toBeGreaterThan(0);
      if (m.cachedInputPerM !== undefined) expect(m.cachedInputPerM).toBeLessThan(m.inputPerM);
      if (m.batchDiscount !== undefined) expect(m.batchDiscount).toBeGreaterThan(0);
    }
  });

  it('gives every priced model a quality tier', () => {
    for (const m of MODEL_PRICES) expect(MODEL_TIERS[m.id]).toBeDefined();
  });
});
