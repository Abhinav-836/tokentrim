import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { worstCaseCost } from '@/lib/intake/ask-model';
import { MAX_TEXT } from '@/lib/intake/limits';
import { DAILY_CAP_USD, resetMemoryLimits, RULES } from '@/lib/server/limits';
import { POST } from './route';

const TEXT = 'Support chat on Claude Sonnet 5.6, 6,000 messages a day';
const LINE = {
  label: 'Support chat', model: 'anthropic/claude-sonnet-5-6', requests: 6000, period: 'day', input_tokens: 1200, output_tokens: 300,
  task_type: 'chat', quality: 'good_enough', repeated_input_percent: null, can_wait_percent: null, guessed: ['quality'],
};

const model = vi.fn<typeof fetch>();
const says = (content: string) => Response.json({ choices: [{ message: { content } }] });
const send = (body: unknown, visitor = '1.1.1.1', headers: Record<string, string> = {}) =>
  POST(new Request('http://localhost/api/intake', { method: 'POST', headers: { 'x-forwarded-for': visitor, ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }));
const problemOf = async (response: Response) => [response.status, ((await response.json()) as { problem?: string }).problem];

beforeEach(() => {
  resetMemoryLimits();
  vi.stubEnv('GROQ_API_KEY', 'test-key');
  vi.stubGlobal('fetch', model);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  model.mockReset().mockImplementation(async () => says(JSON.stringify({ lines: [LINE] })));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('POST /api/intake', () => {
  it('returns form lines with the guesses marked', async () => {
    const response = await send({ text: TEXT });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ lines: [{ requests: '180000', guessed: ['quality', 'inputTokens', 'outputTokens'] }] });
  });

  it('never calls the model without a key, or for text that is too short, too long or not JSON', async () => {
    expect(await problemOf(await send({ text: 'hi' }))).toEqual([400, 'too_short']);
    expect(await problemOf(await send('not json'))).toEqual([400, 'too_short']);
    expect(await problemOf(await send({ text: 'x'.repeat(MAX_TEXT + 1) }))).toEqual([413, 'too_long']);
    vi.stubEnv('GROQ_API_KEY', '');
    expect(await problemOf(await send({ text: TEXT }))).toEqual([503, 'off']);
    expect(model).not.toHaveBeenCalled();
  });

  it('tries the second model when the first is busy, and gives a clear answer when both fail', async () => {
    model.mockResolvedValueOnce(new Response('busy', { status: 429 }));
    expect((await send({ text: TEXT })).status).toBe(200);
    model.mockReset().mockRejectedValue(new DOMException('slow', 'TimeoutError'));
    expect(await problemOf(await send({ text: TEXT }))).toEqual([502, 'failed']);
    expect(model).toHaveBeenCalledTimes(2);
  });

  it('turns a malformed reply into an error, not into form values', async () => {
    model.mockImplementation(async () => says('{"lines":[{"label":"x"}]}'));
    expect(await problemOf(await send({ text: TEXT }))).toEqual([502, 'failed']);
    model.mockImplementation(async () => says('{"lines":[]}'));
    expect(await problemOf(await send({ text: 'What is the capital of France?' }))).toEqual([422, 'nothing_found']);
  });

  it('limits one visitor without blocking another', async () => {
    for (let i = 0; i < RULES.intake.hits; i++) expect((await send({ text: TEXT })).status).toBe(200);
    const blocked = await send({ text: TEXT });
    expect(Number(blocked.headers.get('Retry-After'))).toBeGreaterThan(0);
    expect(await problemOf(blocked)).toEqual([429, 'too_many']);
    expect((await send({ text: TEXT }, '2.2.2.2')).status).toBe(200);
  });

  it('stops for the day before the budget is passed', async () => {
    const affordable = Math.floor(DAILY_CAP_USD / worstCaseCost('openai/gpt-oss-120b'));
    for (let i = 0; i < affordable; i++) await send({ text: TEXT }, `10.0.${i >> 8}.${i & 255}`);
    model.mockClear();
    expect(await problemOf(await send({ text: TEXT }, '9.9.9.9'))).toEqual([503, 'daily_cap']);
    expect(model).not.toHaveBeenCalled();
  });
});
