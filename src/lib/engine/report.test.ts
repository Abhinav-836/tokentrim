import { describe, expect, it } from 'vitest';
import { exampleDraft, parseDraft } from '@/lib/workload';
import type { WorkloadLine } from '@/lib/types';
import { LEVER_ORDER } from './levers';
import { analyseWorkload } from './report';

const line = (overrides: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: 'l1',
  label: 'Support chat',
  modelId: 'openai/gpt-6.3-astra',
  requestsPerMonth: 100_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 200,
  taskType: 'chat',
  quality: 'good_enough',
  cacheablePrefixShare: 0.5,
  batchableShare: 0.2,
  ...overrides,
});

describe('analyseWorkload', () => {
  it('totals the lines, and the levers add up to the whole saving', () => {
    const report = analyseWorkload([line(), line({ id: 'l2', modelId: 'google/gemini-4-carbon', quality: 'cheapest' }), line({ id: 'l3', quality: 'frontier' })]);
    expect(report.leverTotals.map(l => l.lever)).toEqual([...LEVER_ORDER]);
    expect(report.leverTotals.reduce((sum, l) => sum + l.saving, 0)).toBeCloseTo(report.monthlySaving, 6);
    expect(report.leverTotals[0]!.before).toBeCloseTo(report.currentMonthly, 6);
    expect(report.leverTotals.at(-1)!.after).toBeCloseTo(report.optimisedMonthly, 6);
    expect(report.annualSaving).toBeCloseTo(report.monthlySaving * 12, 6);
  });

  it('lists at most three options, cheapest first, and the first is the recommendation', () => {
    const [result] = analyseWorkload([line()]).lines;
    expect(result!.topOptions).toHaveLength(3);
    const costs = result!.topOptions.map(o => o.monthly);
    expect(costs).toEqual([...costs].sort((a, b) => a - b));
    expect(result!.topOptions[0]!.model.id).toBe(result!.recommendedModelId);
  });

  it('still compares three models when the current one is already the cheapest', () => {
    const [result] = analyseWorkload([line({ modelId: 'openai/gpt-6-luna', taskType: 'classification_extraction', quality: 'cheapest', avgInputTokens: 500, avgOutputTokens: 30 })]).lines;
    expect(result!.recommendedModelId).toBe('openai/gpt-6-luna');
    expect(result!.topOptions).toHaveLength(3);
    expect(result!.topOptions.every(o => o.monthly >= result!.currentMonthly)).toBe(true);
  });

  it('is honest about small bills and flags big savings', () => {
    expect(analyseWorkload([line({ requestsPerMonth: 100 })]).verdict).toBe('low');
    expect(analyseWorkload([line()]).verdict).toBe('high');
  });

  it('warns when prompts are longer than the listed price covers', () => {
    const [result] = analyseWorkload([line({ modelId: 'anthropic/claude-haiku-5-5', avgInputTokens: 150_000, quality: 'cheapest' })]).lines;
    expect(result!.warnings.some(w => w.includes('Claude Haiku 5.5') && w.includes('100,000'))).toBe(true);
  });

  it('has a working example, so the "try an example" button can never show an error', () => {
    const lines = exampleDraft().map(d => parseDraft(d).line);
    expect(lines).not.toContain(null);
    expect(analyseWorkload(lines as WorkloadLine[]).monthlySaving).toBeGreaterThan(0);
  });
});
