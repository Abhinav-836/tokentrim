import { findModel } from '@/data/prices';
import { QUALITY_NEEDS, TASK_TYPES } from '@/lib/types';
import { blankLine, LIMITS, MAX_LABEL, MAX_LINES, type DraftField, type DraftLine, type GuessableField } from '@/lib/workload';
import { mentionsRepetition, namesModel, namesProvider, numbersIn, percentsIn } from './evidence';
import { JUDGED_FIELDS, PERIODS, type Period } from './prompt';

/** Months are 30 days here. The arithmetic is ours, never the model's. */
const PER_MONTH: Record<Period, number> = { hour: 720, day: 30, week: 30 / 7, month: 1 };

export class BadReplyError extends Error {}

/**
 * Turns the model's JSON into form lines. The provider promises to follow the schema, but this
 * code does not rely on that: the wrong shape throws, and an impossible value is left blank for
 * the user to fill in. Numbers and model names count as given only if they are in the user's
 * text; the model's own opinion is used just for the kind of task and the quality need.
 */
export function readReply(json: string, userText: string): DraftLine[] {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new BadReplyError('The reply was not JSON.');
  }
  if (!isRecord(data) || !Array.isArray(data.lines)) throw new BadReplyError('The reply had no list of lines.');
  const lines = data.lines.slice(0, MAX_LINES).map((line, index) => readLine(line, index, userText));

  // The model sometimes puts a line on a company the user never mentioned. If another line has one
  // they did mention, that is the better guess.
  const known = lines.find(line => namesProvider(userText, line.modelId));
  if (!known) return lines;
  return lines.map(line => (namesProvider(userText, line.modelId) ? line : { ...line, modelId: known.modelId }));
}

function readLine(value: unknown, index: number, userText: string): DraftLine {
  if (!isRecord(value)) throw new BadReplyError(`Line ${index + 1} was not an object.`);
  const taskType = TASK_TYPES.find(t => t === value.task_type);
  const quality = QUALITY_NEEDS.find(q => q === value.quality);
  if (!taskType || !quality) throw new BadReplyError(`Line ${index + 1} had an unknown task type or quality.`);

  const numbers = numbersIn(userText);
  const tokenCounts = /token/i.test(userText) ? numbers : new Set<number>();
  const percents = percentsIn(userText);
  // No list at all means we cannot tell, so both count as guesses.
  const judged = JUDGED_FIELDS.filter(f => !Array.isArray(value.guessed) || value.guessed.includes(f));
  const guessed = new Set<GuessableField>();

  const draft = blankLine(`intake-${index + 1}`);
  draft.label = typeof value.label === 'string' ? value.label.replace(/\s+/g, ' ').trim().slice(0, MAX_LABEL) : '';
  draft.taskType = taskType;
  draft.quality = quality;
  if (judged.includes('task_type')) guessed.add('taskType');
  // The prompt says to use good_enough when nothing was said, so that answer is always an assumption.
  if (judged.includes('quality') || quality === 'good_enough') guessed.add('quality');

  if (typeof value.model === 'string' && findModel(value.model)) {
    draft.modelId = value.model;
    if (!namesModel(userText, value.model)) guessed.add('modelId');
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
      if (!isWritten(requests, numbers)) guessed.add('requests');
    }
  }

  const tokens = (field: 'inputTokens' | 'outputTokens', replyField: 'input_tokens' | 'output_tokens') => {
    const count = wholeNumber(value[replyField]);
    if (count === null || !inRange(field, count)) return;
    draft[field] = String(count);
    if (!tokenCounts.has(count)) guessed.add(field);
  };
  tokens('inputTokens', 'input_tokens');
  tokens('outputTokens', 'output_tokens');

  const percent = (field: 'cachePercent' | 'batchPercent', replyField: 'repeated_input_percent' | 'can_wait_percent') => {
    const share = wholeNumber(value[replyField]);
    if (share === null || share > 100) return; // not mentioned: stays at 0, which claims no saving
    draft[field] = share;
    if (!percents.has(share)) guessed.add(field);
  };
  if (mentionsRepetition(userText)) percent('cachePercent', 'repeated_input_percent');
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
