# Tests

```bash
npm test                 # everything, once
npm run test:watch       # while working
npx vitest run src/lib/engine/levers.test.ts   # one file
```

72 tests in 10 files. They need no keys, network or Docker. GitHub Actions runs them with lint and type checks on every push to `main`.

## Cost engine

| File | What it covers |
|---|---|
| `src/lib/engine/cost.test.ts` | Monthly list cost by hand-checked numbers, and impossible input is an error instead of a number |
| `src/lib/engine/downgrade.test.ts` | The cheapest model that meets the quality need, never one below it, ties go to the provider you already use, and what a switch means besides the price |
| `src/lib/engine/levers.test.ts` | Each step alone and in order. **No double-counting:** for every model at every quality level, the steps add up exactly to the total saving |
| `src/lib/engine/report.test.ts` | Several workloads together, three alternatives for every one of them, the $1,000 and $50 verdicts, warnings for prompts longer than a listed price allows |
| `src/data/prices.test.ts` | Every price has an official source and a check date, and every model has a tier |
| `src/data/docs.test.ts` | PRICING_SOURCES.md lists every price in the engine, and PROMPTS.md holds the exact prompt and schema that are sent |

## Reading plain English (the LLM's output is checked, not trusted)

| File | What it covers |
|---|---|
| `src/lib/intake/reply.test.ts` | Wrong shapes, absurd numbers and unknown models. A number counts as given only if it is in the visitor's text |
| `src/app/api/intake/route.test.ts` | Second model when the first is busy, malformed replies, visitor limit, daily budget, no call at all without a key |

## Form, saving and sharing

| File | What it covers |
|---|---|
| `src/lib/workload.test.ts` | Typed numbers (including 1,20,000), helpful errors, damaged browser storage |
| `src/app/api/sharing.test.ts` | Saved reports hold no typed names, incomplete or invented workloads are refused, leads survive a failed email, one inbox cannot be flooded, limits and the budget hold when calls arrive together. Runs the real SQL on PGlite |

## Not tested automatically

- The live model. `npm run intake:try` sends nine descriptions to a running copy with a real key. PROMPTS.md records what came back.
- The pages themselves. I click through them in a browser. If this grew, the first end-to-end test would be form, results, save, open the link.
