# Build log

## Day 1 — 2026-12-18
**Hours worked:** 0.5
**Shipped today:** Nothing in code. Read the full brief twice and wrote my own checklist of the six MVP features, the 15 required files and the git rules.
**Learned:** The brief scores the entrepreneurial files (GTM, unit economics, customer conversations) as heavily as the code, and only one feature is allowed to use an LLM: turning plain English into workload lines. All the cost maths has to be deterministic.
**Stuck on:** Who the three customer conversations will be with. People who actually pay for LLM APIs, not students on free tiers.
**Tomorrow:** Name the product, set up the repo with CI, write the core types and the first cost function with tests. Start messaging people for the conversations.

## Day 2 — 2026-12-19
**Hours worked:** 2
**Shipped today:** Named it TokenTrim. Next.js 16 + TypeScript (strict) skeleton, ESLint, Vitest, and a GitHub Actions workflow that runs lint, typecheck and tests on every push to main. Core types for providers, task types, quality needs, model prices and workload lines. First engine function, `monthlyListCost`, with 3 tests, including one that rejects impossible input instead of producing a number.
**Learned:** Putting the "share of input that is a repeated prefix" and "share of requests that can wait 24 h" on the workload line itself keeps the caching and batch maths simple and testable later.
**Stuck on:** Which open-weight host to use as the sixth provider (Groq or Together). Picking Groq for now because its pricing page lists per-model input/output prices clearly; will confirm when collecting prices.
**Tomorrow:** Collect official prices for 6 providers (flagship, mid, small each) into a data file with source URL and date, start PRICING_SOURCES.md and MODEL_TIERS.md, and write the model-downgrade step with tests.
