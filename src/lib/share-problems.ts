export const SHARE_PROBLEMS = {
  off: 'Saving reports is switched off right now. Your numbers above are still right.',
  bad_workload: 'Something in the workload is not complete. Go back to the form and check it.',
  bad_email: 'Check the email address. It should look like name@company.com.',
  no_report: 'We could not find that report. Reload the page and try again.',
  too_many: 'That is a lot of requests in a short time. Try again in an hour.',
  failed: 'That did not go through. Try again in a moment.',
} as const;
export type ShareProblem = keyof typeof SHARE_PROBLEMS;

export function shareMessage(code: unknown): string {
  return typeof code === 'string' && code in SHARE_PROBLEMS ? SHARE_PROBLEMS[code as ShareProblem] : SHARE_PROBLEMS.failed;
}
