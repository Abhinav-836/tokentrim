# TokenTrim

TokenTrim tells engineers and founders what their LLM API bill should be. Describe your workload (models, requests, prompt sizes) and see what you spend today, which cheaper models meet your quality bar, and which pricing levers you are missing, with every price linked to the provider's official pricing page.

> Work in progress (Credex Round 1 build, 18–24 Dec 2026). Screenshots, demo video, live URL and the Decisions section are added as the features land.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm test
```

Requires Node 20.9 or newer. Everything except the plain-English box works without environment variables. To turn that on, copy `.env.example` to `.env.local` and add a Groq key.

## Project files

- `BUILD_LOG.md` – one entry per day
- `src/lib/types.ts` – shared types for workload lines and model prices
- `src/lib/engine/` – the deterministic cost engine (no LLM calls): `downgrade.ts` and `levers.ts` per line, `report.ts` for the whole workload
- `src/lib/workload.ts` – the form's data and the one check every workload passes before it is costed
- `src/lib/intake/` and `src/app/api/intake/` – the only AI feature: plain English in, form lines out, every value checked (see `PROMPTS.md`)
- `src/components/` – the form (`PlainEnglish`, `WorkloadForm`, `LineEditor`) and the report (`ReportView`, `LeverChart`)
