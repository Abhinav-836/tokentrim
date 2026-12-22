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

## Day 3 — 2026-12-20
**Hours worked:** 3
**Shipped today:** First customer conversation (a founder spending about ₹12,000 a month across ChatGPT, Claude and Gemini) written up in CUSTOMER_CONVERSATIONS.md. Official prices for 18 models from 6 providers in `src/data/prices.ts`, each with its source URL and check date, plus PRICING_SOURCES.md. Quality tiers in `src/data/tiers.ts` and MODEL_TIERS.md. The first saving lever, `suggestDowngrade`: the cheapest model that still meets the user's quality need for the task, with an option to stay with the same provider. 11 new tests (14 in total), including one that checks every price has a source and every model has a tier.
**Learned:** The cheapest replacement depends on the input/output mix, not just the input price. My own hand calculation in one test was wrong (I expected DeepSeek V4 Pro, but Mistral Large 4 is cheaper for that workload), and the test caught it. The customer call changed the design: he dropped local models over quality and security, so the engine rates models conservatively and can stay with the current provider.
**Stuck on:** Mistral's marketing page and its docs show different prices for Mistral Large. I used the higher docs price and wrote down why. The tiers are based on each provider's own positioning, not yet on independent benchmarks.
**Tomorrow:** Prompt caching and batch levers on top of the downgrade (in that order, with a test that they don't double-count), check the tiers against public benchmarks, and start the workload input form. Keep looking for conversations 2 and 3.

## Day 4 — 2026-12-21
**Hours worked:** 2.5
**Shipped today:** The other three saving levers in `src/lib/engine/levers.ts`: prompt caching (cache reads at the read price, cache misses at the write price, 90% hit rate stated as an assumption), batch pricing on the share of requests that can wait, and Meterline's flat 20% committed-capacity discount. `analyseLine` applies all four levers in a fixed order (downgrade, caching, batch, committed), each starting from the cost the previous one left, so the savings add up exactly to the total. Checked every quality tier against the Artificial Analysis Intelligence Index and added the scores to MODEL_TIERS.md. 8 new tests (22 in total), including one that runs every model at every quality level and checks the steps sum to the total saving.
**Learned:** Two savings can't simply be added. 50% caching and 40% batch on the same line give $253.60, not the $237 you'd get by adding their separate savings, because batch only discounts what caching left. Measuring each lever on the cost left by the one before makes double-counting impossible by construction. Also, a provider's "flagship" label isn't a quality guarantee: Mistral Large 4 scores 24 on the index, the same as GPT-6 Luna.
**Stuck on:** Several models have no published score yet (the Gemini models, DeepSeek V4 Pro, the small Mistral and gpt-oss models). I kept their tier from the provider's positioning, marked the stronger ones unverified, and did not guess numbers.
**Tomorrow:** The workload input form (multi-line, saved across reloads) and the results page showing each lever step, then the plain-English intake. Keep looking for conversations 2 and 3.

## Day 5 — 2026-12-22
**Hours worked:** 3
**Shipped today:** TokenTrim is usable. The input form takes up to 10 workloads, shows today's cost while you type, explains each wrong field, and survives a reload. The results page shows the old bill struck out next to the new one, a waterfall of what each lever removes, and a card per workload with the recommended model, the reason, and the three cheapest models that qualify. Added the missing fifth lever, routing: 30% of simple requests go to a light model from the same provider. Added Claude Opus 5.6, Claude Sonnet 5.6, Gemini 4 Carbon and Gemini 3.8 Flash. 18 new tests (40 in total).
**Learned:** Routing changes every step after it. Once a line is split between two models, caching and batch have to be priced on each model with its own rates, so I rewrote those steps to work on a mix. Looking at my own example report also showed a bad suggestion: a Claude user was told to move to OpenAI for a model that costs exactly the same as Claude Haiku. Ties now go to the provider you already use.
**Stuck on:** Gemini 3.8 Flash doubles in price on 1 January. I priced it at the 2027 rate so the advice does not expire in ten days. The 30% routing share is an assumption I can't check without real traffic, so the results page says so.
**Tomorrow:** The plain-English intake with schema checks and a manual fallback, saving and sharing a report by link, email capture with rate limits, and the first deploy. Conversations 2 and 3 are still open.
