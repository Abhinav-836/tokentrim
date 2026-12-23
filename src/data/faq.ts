/** The questions on the home page. LANDING_COPY.md points here so the two cannot drift apart. */
export const FAQ = [
  {
    question: 'Is my data stored?',
    answer:
      'Not unless you save a report. The numbers are worked out in your browser. If you create a public link or ask for an email, we store the report, and your email, company and role in a separate table that no public page reads. Text you type in the plain-English box goes to Groq to be read, and we keep none of it.',
  },
  {
    question: 'How accurate is this?',
    answer:
      'The arithmetic is exact for the volumes you enter, using list prices from each provider’s own page. The savings rest on assumptions, such as a 90% cache hit rate and 30% of requests being simple. Every report lists them. If you already have a negotiated discount, your real saving is smaller.',
  },
  {
    question: 'How do you decide that a cheaper model is good enough?',
    answer:
      'Each model has a tier based on public benchmarks and its provider’s documentation. We only suggest models at or above the tier your task and quality setting need. It is a shortlist to test, not a promise: run your own examples through a model before you switch.',
  },
  {
    question: 'What is the catch?',
    answer:
      'Meterline sells committed LLM capacity, and hopes some people with large bills will want a call. The report shows that part of the saving separately, and every other step is something you can do without us.',
  },
  {
    question: 'Do you need my API keys or invoices?',
    answer: 'No. You need rough monthly requests and average tokens in and out. Your provider’s usage page shows both.',
  },
] as const;
