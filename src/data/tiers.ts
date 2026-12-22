import type { QualityNeed, QualityTier, TaskType } from '@/lib/types';

/**
 * Quality tier of every priced model. The reasoning and benchmark links for each one
 * are in MODEL_TIERS.md. When unsure, a model gets the lower tier: a missed saving
 * costs the user money, a bad downgrade costs them their product.
 */
export const MODEL_TIERS: Readonly<Record<string, QualityTier>> = {
  'openai/gpt-6.3-astra': 'frontier',
  'openai/gpt-6.2-sol': 'strong',
  'openai/gpt-6.1-terra': 'strong',
  'openai/gpt-6-luna': 'light',
  'anthropic/claude-fable-5-2': 'frontier',
  'anthropic/claude-opus-5-6': 'frontier',
  'anthropic/claude-opus-5-5': 'frontier',
  // Index 59: over the frontier line (55), at a mid-size price.
  'anthropic/claude-sonnet-5-6': 'frontier',
  'anthropic/claude-sonnet-5-5': 'strong',
  'anthropic/claude-haiku-5-5': 'light',
  'google/gemini-4-carbon': 'frontier',
  'google/gemini-3.1-pro-preview': 'frontier',
  'google/gemini-3.8-flash': 'strong',
  'google/gemini-3.1-flash-lite': 'light',
  // Artificial Analysis Intelligence Index 24 (same as GPT-6 Luna): light, despite being Mistral's flagship.
  'mistral/mistral-large-4': 'light',
  'mistral/mistral-small-4': 'light',
  'mistral/ministral-3-8b': 'light',
  'deepseek/deepseek-v4-pro': 'strong',
  'deepseek/deepseek-flash': 'light',
  'groq/gpt-oss-120b': 'light',
  'groq/gpt-oss-20b': 'light',
};

const RANK: Record<QualityTier, number> = { light: 0, strong: 1, frontier: 2 };

/** Tasks where a light model fails too often to suggest, even when the user asks for the cheapest option. */
const HARD_TASKS: readonly TaskType[] = ['code_generation', 'agentic'];

export function isHardTask(task: TaskType): boolean {
  return HARD_TASKS.includes(task);
}

/** The lowest tier a model may have to be suggested for this task and quality need. */
export function minimumTier(task: TaskType, need: QualityNeed): QualityTier {
  if (need === 'frontier') return 'frontier';
  if (need === 'good_enough') return 'strong';
  return isHardTask(task) ? 'strong' : 'light';
}

export function meetsTier(modelTier: QualityTier, required: QualityTier): boolean {
  return RANK[modelTier] >= RANK[required];
}
