import { findModel } from '@/data/prices';
import { QUALITY_NEEDS, TASK_TYPES, type QualityNeed, type TaskType, type WorkloadLine } from '@/lib/types';

/**
 * The form's own shape: numbers stay as typed text and shares as whole percentages, so a
 * half-typed field is never silently turned into a zero. parseDraft is the only way from here
 * to a WorkloadLine. The plain-English intake fills in drafts too, so it goes through the same check.
 */
export interface DraftLine {
  id: string;
  label: string;
  modelId: string;
  requests: string;
  inputTokens: string;
  outputTokens: string;
  taskType: TaskType;
  quality: QualityNeed;
  cachePercent: number;
  batchPercent: number;
  /** Fields the plain-English intake estimated. Shown as "our guess" until the user edits or accepts them. */
  guessed?: GuessableField[];
}

export const GUESSABLE_FIELDS = [
  'modelId',
  'requests',
  'inputTokens',
  'outputTokens',
  'taskType',
  'quality',
  'cachePercent',
  'batchPercent',
] as const;
export type GuessableField = (typeof GUESSABLE_FIELDS)[number];

export const MAX_LINES = 10;
export const MAX_LABEL = 60;

/** Upper bounds that catch typos (an extra three zeros) without blocking real large customers. */
export const LIMITS = { requests: 1_000_000_000, inputTokens: 2_000_000, outputTokens: 200_000 } as const;

export type DraftField = keyof typeof LIMITS;
export type DraftErrors = Partial<Record<DraftField | 'modelId', string>>;

export const TASK_LABELS: Readonly<Record<TaskType, string>> = {
  chat: 'Chat or support',
  classification_extraction: 'Classification or extraction',
  summarisation: 'Summarising',
  code_generation: 'Writing code',
  rag_qa: 'Answers from documents (RAG)',
  agentic: 'Agents and tool use',
};

export const QUALITY_LABELS: Readonly<Record<QualityNeed, string>> = {
  frontier: 'Must stay frontier',
  good_enough: 'Good enough is fine',
  cheapest: 'Cheapest that works',
};

export function blankLine(id: string): DraftLine {
  return {
    id,
    label: '',
    modelId: 'anthropic/claude-sonnet-5-6',
    requests: '',
    inputTokens: '',
    outputTokens: '',
    taskType: 'chat',
    quality: 'good_enough',
    cachePercent: 0,
    batchPercent: 0,
  };
}

/** A realistic workload across three providers, which is how small teams really run, so a visitor can see a full report before typing anything. */
export function exampleDraft(): DraftLine[] {
  return [
    { ...blankLine('example-1'), label: 'Support chat', modelId: 'openai/gpt-6.2-sol', requests: '180000', inputTokens: '1800', outputTokens: '350', cachePercent: 60 },
    { ...blankLine('example-2'), label: 'Nightly ticket tagging', modelId: 'anthropic/claude-sonnet-5-6', requests: '400000', inputTokens: '600', outputTokens: '40', taskType: 'classification_extraction', quality: 'cheapest', cachePercent: 50, batchPercent: 100 },
    { ...blankLine('example-3'), label: 'Answers from the help centre', modelId: 'google/gemini-3.8-flash', requests: '60000', inputTokens: '4000', outputTokens: '300', taskType: 'rag_qa', cachePercent: 30 },
  ];
}

const FIELD_NAMES: Record<DraftField, string> = {
  requests: 'requests per month',
  inputTokens: 'tokens in',
  outputTokens: 'tokens out',
};

/** Accepts "120,000", "120 000" and Indian grouping "1,20,000"; rejects anything else that is not a whole number. */
export function parseCount(text: string): number | null {
  const cleaned = text.replace(/[,\s_]/g, '');
  return /^\d+$/.test(cleaned) ? Number(cleaned) : null;
}

export function parseDraft(draft: DraftLine): { line: WorkloadLine | null; errors: DraftErrors } {
  const errors: DraftErrors = {};
  const counts = {} as Record<DraftField, number>;
  for (const field of Object.keys(LIMITS) as DraftField[]) {
    const value = parseCount(draft[field]);
    if (value === null) errors[field] = draft[field].trim() === '' ? `Enter ${FIELD_NAMES[field]}.` : 'Use a whole number, like 1200.';
    else if (value < 1 && field !== 'outputTokens') errors[field] = 'Must be at least 1.';
    else if (value > LIMITS[field]) errors[field] = `That is over ${LIMITS[field].toLocaleString('en-US')}. Check for extra zeros.`;
    else counts[field] = value;
  }
  if (!findModel(draft.modelId)) errors.modelId = 'Pick a model from the list.';
  if (Object.keys(errors).length > 0) return { line: null, errors };

  return {
    errors,
    line: {
      id: draft.id,
      label: draft.label.trim().slice(0, MAX_LABEL),
      modelId: draft.modelId,
      requestsPerMonth: counts.requests,
      avgInputTokens: counts.inputTokens,
      avgOutputTokens: counts.outputTokens,
      taskType: draft.taskType,
      quality: draft.quality,
      cacheablePrefixShare: clampPercent(draft.cachePercent) / 100,
      batchableShare: clampPercent(draft.batchPercent) / 100,
    },
  };
}

/**
 * Reads whatever is in browser storage. It may be from an older version of the form or edited
 * by hand, so every field is checked and a bad line is dropped rather than trusted.
 */
export function restoreDrafts(stored: string | null): DraftLine[] | null {
  if (!stored) return null;
  let data: unknown;
  try {
    data = JSON.parse(stored);
  } catch {
    return null;
  }
  if (!Array.isArray(data)) return null;
  const seen = new Set<string>();
  const drafts = data.slice(0, MAX_LINES).flatMap((item): DraftLine[] => {
    if (typeof item !== 'object' || item === null) return [];
    const v = item as Record<string, unknown>;
    if (typeof v.id !== 'string' || v.id === '' || seen.has(v.id)) return [];
    if (typeof v.modelId !== 'string' || !findModel(v.modelId)) return [];
    seen.add(v.id);
    const text = (value: unknown, max: number) => (typeof value === 'string' ? value.slice(0, max) : '');
    return [
      {
        id: v.id,
        label: text(v.label, MAX_LABEL),
        modelId: v.modelId,
        requests: text(v.requests, 20),
        inputTokens: text(v.inputTokens, 20),
        outputTokens: text(v.outputTokens, 20),
        taskType: TASK_TYPES.find(t => t === v.taskType) ?? 'chat',
        quality: QUALITY_NEEDS.find(q => q === v.quality) ?? 'good_enough',
        cachePercent: clampPercent(v.cachePercent),
        batchPercent: clampPercent(v.batchPercent),
        ...keepGuesses(v.guessed),
      },
    ];
  });
  return drafts.length > 0 ? drafts : null;
}

function keepGuesses(value: unknown): Pick<DraftLine, 'guessed'> {
  if (!Array.isArray(value)) return {};
  const guessed = GUESSABLE_FIELDS.filter(field => value.includes(field));
  return guessed.length > 0 ? { guessed } : {};
}

/** Changes a line. Whatever the user just edited is no longer our guess. */
export function applyChange(draft: DraftLine, change: Partial<DraftLine>): DraftLine {
  return { ...draft, ...change, ...(draft.guessed && { guessed: draft.guessed.filter(field => !(field in change)) }) };
}

export function countGuesses(drafts: DraftLine[]): number {
  return drafts.reduce((sum, draft) => sum + (draft.guessed?.length ?? 0), 0);
}

function clampPercent(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : 0;
}
