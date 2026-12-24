# Pricing sources

Every price TokenTrim uses is in [`src/data/prices.ts`](src/data/prices.ts) and is listed here with its official source. `src/data/docs.test.ts` fails if the two differ. All prices are US dollars, standard (real-time) tier. Where a provider has no separate cache-write price, writing costs the normal input price.

## OpenAI

- GPT-6.3 Astra: input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- Prompt caching, GPT-6.3 Astra: write $8.00 / read $0.40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6.2 Sol: input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- Prompt caching, GPT-6.2 Sol: write $2.00 / read $0.10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6.1 Terra: input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- Prompt caching, GPT-6.1 Terra: write $1.00 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- Prompt caching, GPT-6 Luna: write $0.10 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- Batch: 50% off input and output

## Anthropic

- Claude Fable 5.2: input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Prompt caching, Claude Fable 5.2: write $10.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Opus 5.6: input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching, Claude Opus 5.6: write $5.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Opus 5.5: input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Prompt caching, Claude Opus 5.5: write $5.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Sonnet 5.6: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching, Claude Sonnet 5.6: write $2.50 / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Sonnet 5.5: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Prompt caching, Claude Sonnet 5.5: write $2.50 / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Prompt caching, Claude Haiku 5.5: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Batch: 50% off input and output

## Google

- Gemini 4 Carbon: input $4.00 / output $20.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Prompt caching, Gemini 4 Carbon: write $5.00 / read $0.20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini 3.1 Pro (preview): input $2.00 / output $12.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- Prompt caching, Gemini 3.1 Pro (preview): write $2.00 / read $0.20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- Gemini 3.8 Flash: input $1.50 / output $7.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Prompt caching, Gemini 3.8 Flash: write $1.50 / read $0.15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini 3.1 Flash-Lite: input $0.25 / output $1.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- Prompt caching, Gemini 3.1 Flash-Lite: write $0.25 / read $0.025 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- Batch: 50% off input and output

## Mistral

- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Prompt caching, Mistral Large 4: write $0.70 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Mistral Small 4: input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Ministral 3 8B: input $0.15 / output $0.15 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Batch: 50% off input and output

## DeepSeek

- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
- Prompt caching, DeepSeek V4 Pro: write $1.32 / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
- DeepSeek V4.1 Flash: input $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
- Prompt caching, DeepSeek V4.1 Flash: write $0.30 / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
- Batch: no batch price

## Groq (open-weight models)

- gpt-oss-120b (Groq): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-20
- Prompt caching, gpt-oss-120b (Groq): write $0.33 / read $0.165 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-20
- gpt-oss-20b (Groq): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-20
- Prompt caching, gpt-oss-20b (Groq): write $0.17 / read $0.085 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-20
- Batch: 50% off input and output

## Choices I made, and why

- **One price per model, the common case.** Several providers charge more for very long prompts: OpenAI above 272k input tokens, Gemini 3.1 Pro above 200k, Claude Haiku 5.5 above 100k (5x). TokenTrim uses the normal-length price. The limit is stored per model (`priceUpToInputTokens`), and the results page warns when a line's average input is above it.
- **Google: priced at the 2027 rate.** Gemini 3.8 Flash costs $0.75 in / $3.75 out until 31 December 2026 and doubles on 1 January 2027. Gemini 4 starts charging 1.25x input for cache writes on 12 January 2027. I use the 2027 numbers for both, so a suggestion made this week is still right next month. Gemini 3.5 Flash was dropped on 22 December because it is no longer on Google's price page.
- **DeepSeek: peak-hour prices.** DeepSeek halves its prices off-peak (all weekend, and outside 01:00–04:00 and 06:00–10:00 UTC on weekdays). I use the peak price, so DeepSeek is never shown as cheaper than it really is for someone sending traffic in the day.
- **Mistral: two pages disagree.** The marketing page (mistral.ai/pricing) shows Mistral Large at $0.50 in / $1.50 out; the full rate list on docs.mistral.ai shows Mistral Large 4 at $0.70 / $2.10. I use the rate list (higher), so a suggested switch to Mistral is never oversold. Batch (50% off) and the cached-input discount are from mistral.ai/pricing.
- **Anthropic cache writes.** Anthropic charges 1.25x the input price to write a 5-minute cache entry, then about 0.05x to read it. The cache write price is stored (`cacheWritePerM`) so the caching lever can subtract it rather than overstate the saving.
- **Groq caching and batch.** Groq lists per-token prices only for the two gpt-oss models (Llama models are "contact sales", so they are left out). Cached input is 50% off ([docs/prompt-caching](https://console.groq.com/docs/prompt-caching)) and batch is 50% off with a 24 h–7 day window ([docs/batch](https://console.groq.com/docs/batch)).
- **Excluded:** preview-only or specialised models (audio, image, OCR, realtime), older generations still on the price pages, and Claude Mythos (not generally available).

## Keeping this honest

`src/data/prices.test.ts` fails the build if any model is missing a source URL or check date, if a cached price is not below the normal price, or if a priced model has no quality tier. When a price changes, update `prices.ts` and this table in the same commit.
