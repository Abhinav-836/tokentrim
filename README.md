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

Requires Node 20.9 or newer. No environment variables are needed yet.

## Project files

- `BUILD_LOG.md` – one entry per day
- `src/lib/types.ts` – shared types for workload lines and model prices
- `src/lib/engine/` – the deterministic cost engine (no LLM calls)
