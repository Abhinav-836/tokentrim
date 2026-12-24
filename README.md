# TokenTrim

TokenTrim tells engineers and founders what their LLM API bill should be. Describe your workload (models, requests, prompt sizes) and see what you spend today, which cheaper models meet your quality bar, and which pricing levers you are missing, with every price linked to the provider's official pricing page.

**Live URL:** https://tokentrim-roan-five.vercel.app
**Demo video (61 seconds):** https://youtu.be/FQhYhUER-fc

| | |
|---|---|
| ![The workload form with three example workloads](docs/screenshots/form.png) | ![The report: the old bill struck out, the new one beside it, and what each step saves](docs/screenshots/report.png) |
| ![The picture chat apps show for a shared link](docs/screenshots/share-image.png) | <img src="docs/screenshots/shared-mobile.png" alt="A shared report on a phone" width="260"> |

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm test
```

Requires Node 20.9 or newer. No accounts are needed: `npm run dev` saves reports to a temporary in-memory Postgres. To turn on the plain-English box, a lasting database or email, copy `.env.example` to `.env.local` and fill in what you want.

On Vercel, set `DATABASE_URL`, `GROQ_API_KEY` and `RESEND_API_KEY`. The tables are created during the build.

## Decisions

1. **The LLM fills in the form and nothing else.** It would have been quicker to let it write the advice too. But a wrong saving is worse than no saving, so every number comes from tested code, and values the model estimated are marked until the visitor accepts them.
2. **Savings in sequence, not added up.** Each step is priced on what the one before left. The total looks smaller than on tools that add discounts together, and it is the one you would see on the invoice.
3. **The server recomputes every saved report.** Trusting the numbers from the browser would save a few lines. It would also let anyone publish a fake saving under our name.
4. **Saved reports are snapshots.** They take more storage than recomputing from the inputs. In return, a link shows the same numbers next month, even if a provider changes its prices.
5. **Email is a bonus, never a gate.** The full report and a public link need no address. This will collect fewer leads, but the people who do leave one want something.

## Project files

- `BUILD_LOG.md` – one entry per day
- `src/lib/types.ts` – shared types for workload lines and model prices
- `src/lib/engine/` – the deterministic cost engine (no LLM calls): `downgrade.ts` and `levers.ts` per line, `report.ts` for the whole workload
- `src/lib/workload.ts` – the form's data and the one check every workload passes before it is costed
- `src/lib/intake/` and `src/app/api/intake/` – the only AI feature: plain English in, form lines out, every value checked (see `PROMPTS.md`)
- `src/lib/server/`, `src/app/api/reports/`, `src/app/api/leads/` – saving, sharing, email and limits
- `src/app/r/[id]/` – the public report and its share image
- `src/components/` – the form (`PlainEnglish`, `WorkloadForm`, `LineEditor`) and the report (`ReportView`, `LeverChart`)

More: [RETRO](RETRO.md) · [ARCHITECTURE](ARCHITECTURE.md) · [TESTS](TESTS.md) · [PRICING_SOURCES](PRICING_SOURCES.md) · [MODEL_TIERS](MODEL_TIERS.md) · [PROMPTS](PROMPTS.md) · [GTM](GTM.md) · [UNIT_ECONOMICS](UNIT_ECONOMICS.md) · [CUSTOMER_CONVERSATIONS](CUSTOMER_CONVERSATIONS.md) · [LANDING_COPY](LANDING_COPY.md) · [METRICS](METRICS.md)
