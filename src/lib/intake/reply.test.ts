import { describe, expect, it } from 'vitest';
import { parseDraft, restoreDrafts } from '@/lib/workload';
import { namesModel, numbersIn } from './evidence';
import { BadReplyError, readReply } from './reply';

const TEXT = 'We run support chat on Claude Sonnet 5.6, 6,000 messages a day, 1,800 tokens in and 350 out. 60% of the prompt is the same every time.';
const good = {
  label: 'Support chat',
  model: 'anthropic/claude-sonnet-5-6',
  requests: 6000,
  period: 'day',
  input_tokens: 1800,
  output_tokens: 350,
  task_type: 'chat',
  quality: 'good_enough',
  repeated_input_percent: 60,
  can_wait_percent: null,
  guessed: ['quality'],
};
const reply = (...lines: unknown[]) => JSON.stringify({ lines });

describe('readReply', () => {
  it('fills a form line that passes the same check as typed input, and does the monthly sum itself', () => {
    const [draft] = readReply(reply(good), TEXT);
    expect(draft).toMatchObject({ modelId: 'anthropic/claude-sonnet-5-6', requests: '180000', cachePercent: 60, batchPercent: 0, guessed: ['quality'] });
    expect(parseDraft(draft!).line).toMatchObject({ requestsPerMonth: 180_000, cacheablePrefixShare: 0.6 });
  });

  it('marks a model or number as a guess whenever it is not in the text, whatever the model claims', () => {
    const [draft] = readReply(reply({ ...good, model: 'openai/gpt-6-luna', output_tokens: 900, guessed: [] }), TEXT);
    expect(draft!.guessed).toEqual(['quality', 'modelId', 'outputTokens']);
  });

  it('does not mark numbers the user typed, even if the model calls everything a guess (seen live with prompt 1)', () => {
    const [draft] = readReply(reply({ ...good, guessed: ['model', 'requests', 'input_tokens', 'output_tokens', 'task_type', 'quality', 'repeated_input_percent'] }), TEXT);
    expect(draft!.guessed).toEqual(['taskType', 'quality']);
  });

  it('does not take a number about something else as a token count or a percentage', () => {
    const [draft] = readReply(reply({ ...good, input_tokens: 2000, repeated_input_percent: 40 }), 'Support chat on Claude Sonnet 5.6 for 2,000 users in 40 cities, 6,000 messages a day, always the same system prompt');
    expect(draft!.guessed).toEqual(expect.arrayContaining(['inputTokens', 'cachePercent']));
  });

  it('ignores a repeated share when the text says nothing about repetition (seen live with prompt 4)', () => {
    const [draft] = readReply(reply(good), 'Support chat on Claude Sonnet 5.6, 6,000 messages a day, 1,800 tokens in and 350 out.');
    expect(draft).toMatchObject({ cachePercent: 0, guessed: ['quality'] });
  });

  it('leaves missing or impossible numbers blank instead of inventing them', () => {
    const [draft] = readReply(reply({ ...good, requests: null, period: null, input_tokens: -5, output_tokens: 9e9 }), TEXT);
    expect(draft).toMatchObject({ requests: '', inputTokens: '', outputTokens: '' });
    expect(parseDraft(draft!).line).toBeNull();
  });

  it('flags the default model when the user named none', () => {
    expect(readReply(reply({ ...good, model: null, guessed: [] }), 'support chat, 6,000 a day')[0]!.guessed).toContain('modelId');
  });

  it('keeps a line on a company the user mentioned (seen live with the example from the brief)', () => {
    const text = 'We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.';
    const bot = { ...good, model: 'openai/gpt-6.2-sol', requests: 40_000, period: 'month' };
    const [first, second] = readReply(reply(bot, { ...good, model: 'anthropic/claude-haiku-5-5' }), text);
    expect([first!.modelId, second!.modelId]).toEqual(['openai/gpt-6.2-sol', 'openai/gpt-6.2-sol']);
    expect(second!.guessed).toContain('modelId');
  });

  it('rejects replies that are not the agreed shape', () => {
    for (const bad of ['', 'Sure! Here you go', '[]', '{"lines":{}}', reply('x'), reply({ ...good, task_type: 'poetry' }), reply({ ...good, quality: null })]) {
      expect(() => readReply(bad, TEXT), bad).toThrow(BadReplyError);
    }
  });

  it('never returns more lines than the form can hold', () => {
    expect(readReply(reply(...Array.from({ length: 40 }, () => good)), TEXT)).toHaveLength(10);
  });

  it('survives the trip through browser storage with its guesses', () => {
    const drafts = readReply(reply(good), TEXT);
    expect(restoreDrafts(JSON.stringify(drafts))).toEqual(drafts);
  });
});

describe('evidence', () => {
  it('reads numbers the way people write them', () => {
    const found = numbersIn('50k a day, 1.2 million a month, 2 lakh, 1,20,000 and 3 mornings');
    for (const n of [50_000, 1_200_000, 200_000, 120_000, 3]) expect(found.has(n)).toBe(true);
    expect(found.has(3_000_000)).toBe(false);
  });

  it('needs the version, not only the family, before a model counts as named', () => {
    expect(namesModel('we use sonnet 5.6', 'anthropic/claude-sonnet-5-6')).toBe(true);
    expect(namesModel('we use Claude Sonnet', 'anthropic/claude-sonnet-5-6')).toBe(false);
    expect(namesModel('gpt-oss-120b on Groq', 'groq/gpt-oss-120b')).toBe(true);
  });
});
