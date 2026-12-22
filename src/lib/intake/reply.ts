import { findModel } from '@/data/prices';
import { QUALITY_NEEDS, TASK_TYPES } from '@/lib/types';
import { blankLine, LIMITS, MAX_LABEL, MAX_LINES, type DraftField, type DraftLine, type GuessableField } from '@/lib/workload';
import { namesModel, numbersIn } from './evidence';
import { PERIODS, REPLY_FIELDS, type Period, type ReplyField } from './prompt';

/** Months are 30 days here. The arithmetic is ours, never the model's. */
const PER_MONTH: Record<Period, number> = { hour: 720, day: 30, week: 30 / 7, month: 1 };

export class BadReplyError extends Error {}

/**
 * Turns the model's JSON into form lines. The provider promises to follow the schema, but this
 * code does not rely on that: the wrong shape throws, an impossible value is left blank for the
 * user to fill in, and "the user said this" is only believed if the number or model name is
 * really in their text.
 */
export function readReply(json: string, userText: string): DraftLine[] {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new BadReplyError('The reply was not JSON.');
  }
  if (!isRecord(data) || !Array.isArray(data.lines)) throw new BadReplyError('The reply had no list of lines.');
  const numbers = numbersIn(userText);
  return data.lines.slice(0, MAX_LINES).map((line, index) => readLine(line, index, userText, numbers));
}

function readLine(value: unknown, index: number, userText: string, numbers: Set<number>): DraftLine {
  if (!isRecord(value)) throw new BadReplyError(`Line ${index + 1} was not an object.`);
  const taskType = TASK_TYPES.find(t => t === value.task_type);
  const quality = QUALITY_NEEDS.find(q => q === value.quality);
  if (!taskType || !quality) throw new BadReplyError(`Line ${index + 1} had an unknown task type or quality.`);

  const claimed = Array.isArray(value.guessed) ? REPLY_FIELDS.filter(f => (value.guessed as unknown[]).includes(f)) : [...REPLY_FIELDS];
  const guessed = new Set<GuessableField>();
  const mark = (field: GuessableField, replyField: ReplyField, proven = true) => {
    if (claimed.includes(replyField) || !proven) guessed.add(field);
  };

  const draft = blankLine(`intake-${index + 1}`);
  draft.label = typeof value.label === 'string' ? value.label.replace(/\s+/g, ' ').trim().slice(0, MAX_LABEL) : '';
  draft.taskType = taskType;
  draft.quality = quality;
  mark('taskType', 'task_type');
  mark('quality', 'quality');

  if (typeof value.model === 'string' && findModel(value.model)) {
    draft.modelId = value.model;
    mark('modelId', 'model', namesModel(userText, value.model));
  } else {
    guessed.add('modelId'); // the form's default is showing, which the user never chose
  }

  // A missing volume stays empty: a made-up one would become a made-up saving.
  const period = PERIODS.find(p => p === value.period);
  const requests = wholeNumber(value.requests);
  if (requests !== null && period) {
    const monthly = Math.round(requests * PER_MONTH[period]);
    if (inRange('requests', monthly)) {
      draft.requests = String(monthly);
      mark('requests', 'requests', isWritten(requests, numbers));
    }
  }

  const tokens = (field: 'inputTokens' | 'outputTokens', replyField: 'input_tokens' | 'output_tokens') => {
    const count = wholeNumber(value[replyField]);
    if (count === null || !inRange(field, count)) return;
    draft[field] = String(count);
    mark(field, replyField, numbers.has(count));
  };
  tokens('inputTokens', 'input_tokens');
  tokens('outputTokens', 'output_tokens');

  const percent = (field: 'cachePercent' | 'batchPercent', replyField: 'repeated_input_percent' | 'can_wait_percent') => {
    const share = wholeNumber(value[replyField]);
    if (share === null || share > 100) return; // not mentioned: stays at 0, which claims no saving
    draft[field] = share;
    mark(field, replyField, numbers.has(share));
  };
  percent('cachePercent', 'repeated_input_percent');
  percent('batchPercent', 'can_wait_percent');

  return guessed.size > 0 ? { ...draft, guessed: [...guessed] } : draft;
}

/** In the text as it stands, or as two numbers multiplied ("2,000 users, 10 messages each"). */
function isWritten(value: number, numbers: Set<number>): boolean {
  if (numbers.has(value)) return true;
  return [...numbers].some(n => n > 1 && value % n === 0 && numbers.has(value / n));
}

function inRange(field: DraftField, value: number): boolean {
  return value >= (field === 'outputTokens' ? 0 : 1) && value <= LIMITS[field];
}

function wholeNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
