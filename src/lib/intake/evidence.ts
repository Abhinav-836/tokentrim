import { findModel } from '@/data/prices';
import type { Provider } from '@/lib/types';

/** What people write when they mean each company. */
const BRANDS: Record<Provider, RegExp> = {
  openai: /gpt|openai/i,
  anthropic: /claude|anthropic|fable|opus|sonnet|haiku/i,
  google: /gemini|google/i,
  mistral: /mistral/i,
  deepseek: /deepseek/i,
  groq: /groq|gpt-oss/i,
};

const UNITS: Record<string, number> = {
  k: 1e3, thousand: 1e3,
  lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5,
  m: 1e6, mn: 1e6, million: 1e6,
  cr: 1e7, crore: 1e7, crores: 1e7,
  b: 1e9, bn: 1e9, billion: 1e9,
};

/** Every number written in the text, with "50k", "1.2 million" and "2 lakh" spelled out in full. */
export function numbersIn(text: string): Set<number> {
  const found = new Set<number>();
  for (const [, digits, unit] of text.toLowerCase().matchAll(/(\d[\d,]*(?:\.\d+)?)\s*([a-z]+)?/g)) {
    const value = Number(digits!.replace(/,/g, ''));
    found.add(value);
    const scale = unit ? UNITS[unit] : undefined;
    if (scale) found.add(Math.round(value * scale));
  }
  return found;
}

/** Percentages only: "60%" and "60 percent", not the 60 in "60 users". */
export function percentsIn(text: string): Set<number> {
  return new Set([...text.matchAll(/(\d{1,3})\s*(?:%|per\s?cent)/gi)].map(match => Number(match[1])));
}

/** True when the text says anything about input that repeats. Without it, a repeated share is invented. */
export function mentionsRepetition(text: string): boolean {
  return /prompt|context|instruction|cach|same|repeat|identical|fixed|prefix/i.test(text);
}

/** True when the text mentions the company behind this model, by name or by product. */
export function namesProvider(text: string, modelId: string): boolean {
  const model = findModel(modelId);
  return model !== undefined && BRANDS[model.provider].test(text);
}

/** True when the text names this exact model ("sonnet 5.6"), not just its family ("sonnet"). */
export function namesModel(text: string, modelId: string): boolean {
  const model = findModel(modelId);
  if (!model) return false;
  const words = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, ' ').match(/[a-z]+|\d+(?:\.\d+)*/g) ?? [];
  const said = new Set(words(text));
  // People drop the brand ("Sonnet 5.6"), so it is not required.
  const needed = words(model.name).filter(w => !['claude', 'gemini', 'gpt', 'mistral', 'deepseek'].includes(w));
  return needed.length > 0 && needed.every(w => said.has(w));
}
