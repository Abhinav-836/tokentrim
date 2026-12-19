/**
 * Core types shared by the intake form, the LLM intake and the cost engine.
 * Everything the cost engine needs is in a WorkloadLine; the engine never calls an LLM.
 */

export const PROVIDERS = ['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq'] as const;
export type Provider = (typeof PROVIDERS)[number];

export const TASK_TYPES = [
  'chat',
  'classification_extraction',
  'summarisation',
  'code_generation',
  'rag_qa',
  'agentic',
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

/** How good the answer has to be. Maps to the quality tiers in MODEL_TIERS.md. */
export const QUALITY_NEEDS = ['frontier', 'good_enough', 'cheapest'] as const;
export type QualityNeed = (typeof QUALITY_NEEDS)[number];

/** List price in US dollars per 1 million tokens, from the provider's official pricing page. */
export interface ModelPrice {
  id: string; // e.g. "anthropic/claude-sonnet-5-5"
  provider: Provider;
  name: string; // display name
  size: 'flagship' | 'mid' | 'small';
  inputPerM: number;
  outputPerM: number;
  /** Price per 1M tokens read from cache, if the provider offers prompt caching. */
  cachedInputPerM?: number;
  /** Batch API discount as a fraction (0.5 = 50% off), if offered. */
  batchDiscount?: number;
  sourceUrl: string;
  checkedOn: string; // YYYY-MM-DD
}

/** One line of a workload, e.g. "support chat on model X". */
export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  quality: QualityNeed;
  /** Share of input tokens that is a repeated prefix (system prompt, shared context), 0..1. */
  cacheablePrefixShare: number;
  /** Share of requests that can wait up to 24 hours, 0..1. */
  batchableShare: number;
}
