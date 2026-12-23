import { findModel } from '@/data/prices';
import { reserveSpend } from '@/lib/server/limits';
import { MAX_TEXT } from './limits';
import { REPLY_SCHEMA, SYSTEM_PROMPT } from './prompt';

const ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

/** The larger model first. The smaller one is a second chance when the first is busy or slow. */
const MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'] as const;
const TIMEOUT_MS = 8_000;
const MAX_REPLY_TOKENS = 3_000;

export class ModelUnavailableError extends Error {}
export class DailyCapError extends Error {}

export function intakeIsOn(): boolean {
  return Boolean(process.env.GROQ_API_KEY?.trim());
}

/** Upper bound for one call, from the same price list the calculator uses: every character counted as a token. */
export function worstCaseCost(model: string): number {
  const price = findModel(model.replace('openai/', 'groq/'))!;
  const inputTokens = SYSTEM_PROMPT.length + JSON.stringify(REPLY_SCHEMA).length + MAX_TEXT;
  return (inputTokens * price.inputPerM + MAX_REPLY_TOKENS * price.outputPerM) / 1_000_000;
}

/** Returns the model's raw reply. Nothing in it has been checked yet. */
export async function askModel(userText: string): Promise<string> {
  let lastProblem = 'not tried';
  for (const model of MODELS) {
    if (!(await reserveSpend(worstCaseCost(model)))) throw new DailyCapError();
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY?.trim()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          temperature: 0,
          reasoning_effort: 'low',
          max_completion_tokens: MAX_REPLY_TOKENS,
          response_format: { type: 'json_schema', json_schema: { name: 'workload', strict: true, schema: REPLY_SCHEMA } },
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userText },
          ],
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.ok) {
        const body = (await response.json()) as { choices?: Array<{ message?: { content?: unknown } }> };
        const content = body.choices?.[0]?.message?.content;
        if (typeof content === 'string' && content !== '') return content;
        lastProblem = 'empty reply';
      } else {
        lastProblem = `HTTP ${response.status}`;
        if (response.status === 401 || response.status === 403) break; // a bad key will not work on the next model either
      }
    } catch (error) {
      lastProblem = error instanceof Error ? error.name : 'network error';
    }
  }
  throw new ModelUnavailableError(`No model answered (${lastProblem}).`);
}
