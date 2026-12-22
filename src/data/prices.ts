import type { ModelPrice } from '@/lib/types';

/**
 * Official list prices, US dollars per 1 million tokens, standard (non-batch) tier.
 * Every number comes from the provider page in `sourceUrl`, checked on `checkedOn`.
 * PRICING_SOURCES.md explains each choice (which tier, peak vs off-peak, prompt-size limits).
 * When a provider changes a price, change it here and in PRICING_SOURCES.md in the same commit.
 */
const CHECKED = '2026-12-20';
/** Models added or re-checked on Day 5. */
const RECHECKED = '2026-12-22';

const OPENAI = 'https://developers.openai.com/api/docs/pricing';
const ANTHROPIC = 'https://platform.claude.com/docs/en/about-claude/pricing';
const GOOGLE = 'https://aistudio.google.com/docs/pricing';
const MISTRAL = 'https://docs.mistral.ai/inference/pricing';
const DEEPSEEK = 'https://api-docs.deepseek.com/quick_start/pricing';
const GROQ = 'https://console.groq.com/docs/models';

export const MODEL_PRICES: readonly ModelPrice[] = [
  // OpenAI: prices for requests up to 272k input tokens. Batch API is 50% off.
  { id: 'openai/gpt-6.3-astra', provider: 'openai', name: 'GPT-6.3 Astra', size: 'flagship', inputPerM: 8, cachedInputPerM: 0.4, outputPerM: 40, batchDiscount: 0.5, priceUpToInputTokens: 272_000, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: 'openai/gpt-6.2-sol', provider: 'openai', name: 'GPT-6.2 Sol', size: 'mid', inputPerM: 2, cachedInputPerM: 0.1, outputPerM: 10, batchDiscount: 0.5, priceUpToInputTokens: 272_000, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: 'openai/gpt-6.1-terra', provider: 'openai', name: 'GPT-6.1 Terra', size: 'mid', inputPerM: 1, cachedInputPerM: 0.05, outputPerM: 5, batchDiscount: 0.5, priceUpToInputTokens: 272_000, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: 'openai/gpt-6-luna', provider: 'openai', name: 'GPT-6 Luna', size: 'small', inputPerM: 0.1, cachedInputPerM: 0.01, outputPerM: 0.5, batchDiscount: 0.5, priceUpToInputTokens: 272_000, sourceUrl: OPENAI, checkedOn: CHECKED },

  // Anthropic: cache reads ~0.05x input, 5-minute cache writes 1.25x input. Batch is 50% off.
  { id: 'anthropic/claude-fable-5-2', provider: 'anthropic', name: 'Claude Fable 5.2', size: 'flagship', inputPerM: 8, cachedInputPerM: 0.2, cacheWritePerM: 10, outputPerM: 40, batchDiscount: 0.5, sourceUrl: ANTHROPIC, checkedOn: CHECKED },
  { id: 'anthropic/claude-opus-5-6', provider: 'anthropic', name: 'Claude Opus 5.6', size: 'flagship', inputPerM: 4, cachedInputPerM: 0.2, cacheWritePerM: 5, outputPerM: 20, batchDiscount: 0.5, sourceUrl: ANTHROPIC, checkedOn: RECHECKED },
  { id: 'anthropic/claude-opus-5-5', provider: 'anthropic', name: 'Claude Opus 5.5', size: 'flagship', inputPerM: 4, cachedInputPerM: 0.2, cacheWritePerM: 5, outputPerM: 20, batchDiscount: 0.5, sourceUrl: ANTHROPIC, checkedOn: CHECKED },
  { id: 'anthropic/claude-sonnet-5-6', provider: 'anthropic', name: 'Claude Sonnet 5.6', size: 'mid', inputPerM: 2, cachedInputPerM: 0.1, cacheWritePerM: 2.5, outputPerM: 10, batchDiscount: 0.5, sourceUrl: ANTHROPIC, checkedOn: RECHECKED },
  { id: 'anthropic/claude-sonnet-5-5', provider: 'anthropic', name: 'Claude Sonnet 5.5', size: 'mid', inputPerM: 2, cachedInputPerM: 0.1, cacheWritePerM: 2.5, outputPerM: 10, batchDiscount: 0.5, sourceUrl: ANTHROPIC, checkedOn: CHECKED },
  // Haiku 5.5 price for prompts up to 100k tokens; longer prompts cost 5x (see PRICING_SOURCES.md).
  { id: 'anthropic/claude-haiku-5-5', provider: 'anthropic', name: 'Claude Haiku 5.5', size: 'small', inputPerM: 0.1, cachedInputPerM: 0.01, cacheWritePerM: 0.125, outputPerM: 0.5, batchDiscount: 0.5, priceUpToInputTokens: 100_000, sourceUrl: ANTHROPIC, checkedOn: CHECKED },

  // Google: paid tier. Batch is 50% off. Gemini 3.1 Pro price is for prompts up to 200k tokens.
  // Gemini 4 charges 1.25x input for cache writes from 12 Jan 2027, and Gemini 3.8 Flash doubles in price on
  // 1 Jan 2027. Both are priced at the 2027 rate, so a suggestion made today is still true next month.
  { id: 'google/gemini-4-carbon', provider: 'google', name: 'Gemini 4 Carbon', size: 'flagship', inputPerM: 4, cachedInputPerM: 0.2, cacheWritePerM: 5, outputPerM: 20, batchDiscount: 0.5, sourceUrl: GOOGLE, checkedOn: RECHECKED },
  { id: 'google/gemini-3.1-pro-preview', provider: 'google', name: 'Gemini 3.1 Pro (preview)', size: 'flagship', inputPerM: 2, cachedInputPerM: 0.2, outputPerM: 12, batchDiscount: 0.5, priceUpToInputTokens: 200_000, sourceUrl: GOOGLE, checkedOn: CHECKED },
  { id: 'google/gemini-3.8-flash', provider: 'google', name: 'Gemini 3.8 Flash', size: 'mid', inputPerM: 1.5, cachedInputPerM: 0.15, outputPerM: 7.5, batchDiscount: 0.5, sourceUrl: GOOGLE, checkedOn: RECHECKED },
  { id: 'google/gemini-3.1-flash-lite', provider: 'google', name: 'Gemini 3.1 Flash-Lite', size: 'small', inputPerM: 0.25, cachedInputPerM: 0.025, outputPerM: 1.5, batchDiscount: 0.5, sourceUrl: GOOGLE, checkedOn: CHECKED },

  // Mistral: rate list on docs.mistral.ai. Batch is 50% off (mistral.ai/pricing). Only Large lists a cached price.
  { id: 'mistral/mistral-large-4', provider: 'mistral', name: 'Mistral Large 4', size: 'flagship', inputPerM: 0.7, cachedInputPerM: 0.07, outputPerM: 2.1, batchDiscount: 0.5, sourceUrl: MISTRAL, checkedOn: CHECKED },
  { id: 'mistral/mistral-small-4', provider: 'mistral', name: 'Mistral Small 4', size: 'mid', inputPerM: 0.15, outputPerM: 0.6, batchDiscount: 0.5, sourceUrl: MISTRAL, checkedOn: CHECKED },
  { id: 'mistral/ministral-3-8b', provider: 'mistral', name: 'Ministral 3 8B', size: 'small', inputPerM: 0.15, outputPerM: 0.15, batchDiscount: 0.5, sourceUrl: MISTRAL, checkedOn: CHECKED },

  // DeepSeek: peak-hour prices (the higher of the two; off-peak is half). No batch API.
  { id: 'deepseek/deepseek-v4-pro', provider: 'deepseek', name: 'DeepSeek V4 Pro', size: 'flagship', inputPerM: 1.32, cachedInputPerM: 0.044, outputPerM: 3.96, sourceUrl: DEEPSEEK, checkedOn: CHECKED },
  { id: 'deepseek/deepseek-flash', provider: 'deepseek', name: 'DeepSeek V4.1 Flash', size: 'small', inputPerM: 0.3, cachedInputPerM: 0.006, outputPerM: 1.2, sourceUrl: DEEPSEEK, checkedOn: CHECKED },

  // Groq (open-weight models): only the two gpt-oss models list per-token prices.
  // Cached input is 50% off (docs/prompt-caching), batch is 50% off (docs/batch).
  { id: 'groq/gpt-oss-120b', provider: 'groq', name: 'gpt-oss-120b (Groq)', size: 'mid', inputPerM: 0.33, cachedInputPerM: 0.165, outputPerM: 0.71, batchDiscount: 0.5, sourceUrl: GROQ, checkedOn: CHECKED },
  { id: 'groq/gpt-oss-20b', provider: 'groq', name: 'gpt-oss-20b (Groq)', size: 'small', inputPerM: 0.17, cachedInputPerM: 0.085, outputPerM: 0.36, batchDiscount: 0.5, sourceUrl: GROQ, checkedOn: CHECKED },
];

export function findModel(id: string): ModelPrice | undefined {
  return MODEL_PRICES.find(model => model.id === id);
}
