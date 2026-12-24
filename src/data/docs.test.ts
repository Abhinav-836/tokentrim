import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REPLY_SCHEMA, SYSTEM_PROMPT } from '@/lib/intake/prompt';
import { MODEL_PRICES } from './prices';

const read = (file: string) => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const usd = (value: number) => `$${Number(value.toFixed(2)) === value ? value.toFixed(2) : value}`;

describe('the documents match the code', () => {
  it('PRICING_SOURCES.md lists every price with its source and check date', () => {
    const doc = read('PRICING_SOURCES.md');
    for (const m of MODEL_PRICES) {
      const source = `${m.sourceUrl} — checked ${m.checkedOn}`;
      expect(doc).toContain(`- ${m.name}: input ${usd(m.inputPerM)} / output ${usd(m.outputPerM)} per 1M tokens — ${source}`);
      if (m.cachedInputPerM === undefined) continue;
      const write = m.cacheWritePerM ?? m.inputPerM;
      expect(doc).toContain(`- Prompt caching, ${m.name}: write ${usd(write)} / read ${usd(m.cachedInputPerM)} per 1M tokens — ${source}`);
    }
  });

  it('PROMPTS.md holds the exact prompt and schema that are sent', () => {
    const doc = read('PROMPTS.md');
    expect(doc).toContain(SYSTEM_PROMPT);
    expect(doc).toContain(JSON.stringify(REPLY_SCHEMA, null, 2));
  });
});
