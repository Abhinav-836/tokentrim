# Dev log

What changed in the code, day by day, taken from the commit history. The hours, what I learned and where I got stuck are in [BUILD_LOG.md](BUILD_LOG.md).

## CI

Every push to main runs lint, typecheck and all tests. The latest results are on the [Actions page](https://github.com/Abhinav-836/tokentrim/actions).

## 2026-12-19

- `2c0cd00` chore: scaffold Next.js 16 + TypeScript app with ESLint
- `2c2fab9` ci: run lint, typecheck and tests on every push to main
- `4c87712` feat(engine): add workload types and monthly list-price cost with tests
- `f974308` docs: add README and build log for days 1-2

## 2026-12-20

- `2ceb83c` docs: add first customer conversation (founder, ~INR 12k/month across 3 providers)
- `d89bc4e` feat(engine): add official prices for 6 providers, quality tiers and model downgrade lever

## 2026-12-21

- `563a73b` feat(engine): add caching, batch and committed-capacity levers with no double counting; check tiers against benchmarks

## 2026-12-22

- `7448312` feat(engine): add routing lever, refresh Anthropic and Google models, prefer the current provider on ties
- `3cb025b` feat(engine): add whole-workload report and checked form input
- `d8d873c` feat(ui): add workload form and results page with saving waterfall
- `e5fca2f` docs: add build log for day 5 and update project files list
- `8760bd7` feat(intake): read plain-English workloads with an LLM and check every value
- `141a50f` feat(ui): add plain-English box and mark guessed values in the form
- `ea4f24b` docs: add PROMPTS.md, live intake check script and build log update
- `f2fbc45` fix(intake): check guesses in code and correct the prompt after live runs
- `82f29cd` docs: record live intake results in PROMPTS.md and build log

## 2026-12-23

- `746d351` feat: save reports to Postgres and count limits in the database
- `a73985f` feat: capture leads after the results and email the report link
- `2b73caf` feat: public report links with a share image of the saving
- `aa415eb` test: saving, leads and limits against real Postgres
- `6b0af39` feat: answer common questions on the home page and show a three-provider example
- `65470d0` docs: architecture and tests
- `2bbf2ac` docs: go to market, unit economics, landing copy and metrics
- `84a2b88` docs: README decisions and screenshots, build log day 6
- `aab1644` docs: add the live URL and first deploy to the build log
- `5500856` fix: keep the button on shared reports at its normal width

## 2026-12-24

- `0e580d5` feat: say on the first screen that the tool checks API bills, not subscriptions
- `7c12e06` docs: customer conversations 2 and 3, and who the tool is not for
- `957038a` docs: full prompt and schema in PROMPTS.md, one line per price, and a test that keeps both true
- `178c412` docs: shorten the first customer conversation
- `319e9a8` fix(intake): read model classes and long prompts, and never switch to a company the user did not name
- `c159f1f` fix(intake): count nightly amounts per day, even next to a monthly number
- `6f334e2` docs: retro, build log day 7 and corrected hours
- `f220bbb` fix(intake): ignore a repeated prompt share the user never mentioned
- `dfbaa80` test: give the percentage check a text that mentions a repeated prompt
- `1e05e70` feat(results): compare three alternatives per workload with quality tier and trade-off
- `f16fb44` docs: add the demo video to the README
