import { describe, expect, it } from 'vitest';
import { suggestDowngrade, tradeOff } from './downgrade';
import { MODEL_PRICES } from '@/data/prices';
import { MODEL_TIERS } from '@/data/tiers';
import type { WorkloadLine } from '@/lib/types';

const line = (overrides: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: 'l1',
  label: 'Support chat',
  modelId: 'openai/gpt-6.3-astra',
  requestsPerMonth: 100_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 200,
  taskType: 'chat',
  quality: 'good_enough',
  cacheablePrefixShare: 0,
  batchableShare: 0,
  ...overrides,
});

describe('suggestDowngrade', () => {
  it('moves a "good enough" chat line off a frontier model to the cheapest strong model', () => {
    // 100M input + 20M output tokens. Astra: 100*8 + 20*40 = $1,600.
    // Cheapest strong model for this mix: GPT-6.1 Terra, 100*1 + 20*5 = $200.
    // (DeepSeek V4 Pro would be $211.20, Gemini 3.8 Flash $300. Mistral Large 4 at $112 is
    // cheaper but rated light after the benchmark check on 21 Dec, so it is not allowed here.)
    const s = suggestDowngrade(line());
    expect(s?.toModelId).toBe('openai/gpt-6.1-terra');
    expect(s?.currentMonthly).toBeCloseTo(1600, 6);
    expect(s?.newMonthly).toBeCloseTo(200, 6);
    expect(s?.monthlySaving).toBeCloseTo(1400, 6);
  });

  it('never suggests a model below the quality the user asked for', () => {
    const s = suggestDowngrade(line({ quality: 'frontier', modelId: 'anthropic/claude-fable-5-2' }));
    expect(s).not.toBeNull();
    expect(MODEL_TIERS[s!.toModelId]).toBe('frontier');
  });

  it('does not put a light model on code generation, even when the user asks for the cheapest', () => {
    const s = suggestDowngrade(line({ taskType: 'code_generation', quality: 'cheapest' }));
    expect(s).not.toBeNull();
    expect(MODEL_TIERS[s!.toModelId]).not.toBe('light');
  });

  it('does allow a light model for simple classification when the user asks for the cheapest', () => {
    const s = suggestDowngrade(line({ taskType: 'classification_extraction', quality: 'cheapest' }));
    expect(MODEL_TIERS[s!.toModelId]).toBe('light');
  });

  it('stays with the same provider when asked to', () => {
    const s = suggestDowngrade(line(), { sameProviderOnly: true });
    expect(s?.toModelId.startsWith('openai/')).toBe(true);
    expect(s?.toModelId).toBe('openai/gpt-6.1-terra');
    expect(s?.reason).toContain('Same provider');
  });

  it('prefers the current provider when two models cost the same', () => {
    // GPT-6 Luna and Claude Haiku 5.5 have identical prices. With few output tokens both beat Ministral 3 8B.
    const cheap = { taskType: 'classification_extraction', quality: 'cheapest', avgOutputTokens: 40 } as const;
    expect(suggestDowngrade(line({ ...cheap, modelId: 'anthropic/claude-sonnet-5-6' }))?.toModelId).toBe('anthropic/claude-haiku-5-5');
    expect(suggestDowngrade(line({ ...cheap, modelId: 'openai/gpt-6.2-sol' }))?.toModelId).toBe('openai/gpt-6-luna');
  });

  it('returns null when the current model is already the cheapest acceptable one', () => {
    // Ministral 3 8B: 100*0.15 + 20*0.15 = $18, the lowest of all 21 models for this mix.
    expect(suggestDowngrade(line({ modelId: 'mistral/ministral-3-8b', quality: 'cheapest' }))).toBeNull();
  });

  it('only ever suggests something cheaper, so the saving is always positive', () => {
    for (const model of MODEL_PRICES) {
      const s = suggestDowngrade(line({ modelId: model.id }));
      if (s) expect(s.monthlySaving).toBeGreaterThan(0);
    }
  });

  it('says what a switch means besides the price', () => {
    const terra = MODEL_PRICES.find(m => m.id === 'openai/gpt-6.1-terra')!;
    expect(tradeOff('anthropic/claude-sonnet-5-6', terra)).toBe('New contract and key with OpenAI, a step below what you use, so test it first.');
    expect(tradeOff('openai/gpt-6.2-sol', terra)).toBe('Same provider, no step down in rating.');
  });

  it('rejects a model it has no price for instead of guessing', () => {
    expect(() => suggestDowngrade(line({ modelId: 'made-up/model' }))).toThrow('Unknown model');
  });
});
