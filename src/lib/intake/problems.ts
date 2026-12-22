export const PROBLEM_MESSAGES = {
  off: 'Reading plain English is switched off right now. The form below does the same job.',
  too_short: 'Add a little more: which model, for what, and about how many requests.',
  too_long: 'That is longer than we can read. Keep it to the models, the jobs and the volumes.',
  too_many: 'That is a lot of tries in a few minutes. Wait a little, or fill in the form below.',
  daily_cap: "We have used today's budget for reading plain English. The form below works as usual.",
  nothing_found: 'We could not find any LLM usage in that. Name a model or a job and roughly how often it runs, or use the form below.',
  failed: 'We could not read that just now. Your text is still here to try again, or fill in the form below.',
} as const;

export type IntakeProblem = keyof typeof PROBLEM_MESSAGES;

export function messageFor(code: unknown): string {
  return typeof code === 'string' && code in PROBLEM_MESSAGES ? PROBLEM_MESSAGES[code as IntakeProblem] : PROBLEM_MESSAGES.failed;
}
