import { describe, expect, it } from 'vitest';
import { blankLine, exampleDraft, MAX_LINES, parseCount, parseDraft, restoreDrafts } from './workload';

const filled = { ...blankLine('a'), requests: '1,20,000', inputTokens: '1800', outputTokens: '0', cachePercent: 60, batchPercent: 25 };

describe('parseCount', () => {
  it('accepts western and Indian digit grouping', () => {
    expect(parseCount('120,000')).toBe(120_000);
    expect(parseCount('1,20,000')).toBe(120_000);
    expect(parseCount(' 1200 ')).toBe(1200);
  });

  it('rejects anything it would have to guess at', () => {
    for (const text of ['', '1.5', '-3', '10k', 'abc', '1e6']) expect(parseCount(text)).toBeNull();
  });
});

describe('parseDraft', () => {
  it('turns a filled form line into an engine line, with percentages as shares', () => {
    const { line, errors } = parseDraft(filled);
    expect(errors).toEqual({});
    expect(line).toMatchObject({ requestsPerMonth: 120_000, avgOutputTokens: 0, cacheablePrefixShare: 0.6, batchableShare: 0.25 });
  });

  it('reports each bad field and returns no line, so nothing is calculated from a typo', () => {
    const { line, errors } = parseDraft({ ...filled, requests: '', inputTokens: '10k', outputTokens: '9999999' });
    expect(line).toBeNull();
    expect(Object.keys(errors).sort()).toEqual(['inputTokens', 'outputTokens', 'requests']);
  });

  it('rejects a model that is not in the price list', () => {
    expect(parseDraft({ ...filled, modelId: 'made-up/model' }).errors.modelId).toBeDefined();
  });
});

describe('restoreDrafts', () => {
  it('brings back exactly what was saved', () => {
    expect(restoreDrafts(JSON.stringify(exampleDraft()))).toEqual(exampleDraft());
  });

  it('drops damaged lines and cleans odd values instead of crashing', () => {
    const stored = JSON.stringify([{ ...filled, taskType: 'poetry', cachePercent: 900 }, { id: 'b', modelId: 'gone/model' }, null, 'x']);
    const drafts = restoreDrafts(stored);
    expect(drafts).toHaveLength(1);
    expect(drafts![0]).toMatchObject({ taskType: 'chat', cachePercent: 100 });
  });

  it('returns null for nothing, broken JSON or the wrong shape, and caps the number of lines', () => {
    for (const bad of [null, '', '{oops', '{"a":1}', '[]']) expect(restoreDrafts(bad)).toBeNull();
    const many = Array.from({ length: 30 }, (_, i) => ({ ...filled, id: `l${i}` }));
    expect(restoreDrafts(JSON.stringify(many))).toHaveLength(MAX_LINES);
  });
});
