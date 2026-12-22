# Pricing sources

Every price TokenTrim uses lives in [`src/data/prices.ts`](src/data/prices.ts) and is listed here with its official source.
All prices are US dollars per 1 million tokens, standard (real-time) tier. **Checked on: 2026-12-20**, with the Anthropic and Google rows re-checked on **2026-12-22**.

| Provider | Model | Input | Cached input | Output | Batch | Source |
|---|---|---|---|---|---|---|
| OpenAI | GPT-6.3 Astra | 8.00 | 0.40 | 40.00 | 50% off | [developers.openai.com/api/docs/pricing](https://developers.openai.com/api/docs/pricing) |
| OpenAI | GPT-6.2 Sol | 2.00 | 0.10 | 10.00 | 50% off | same |
| OpenAI | GPT-6.1 Terra | 1.00 | 0.05 | 5.00 | 50% off | same |
| OpenAI | GPT-6 Luna | 0.10 | 0.01 | 0.50 | 50% off | same |
| Anthropic | Claude Fable 5.2 | 8.00 | 0.20 (write 10.00) | 40.00 | 50% off | [platform.claude.com/docs/en/about-claude/pricing](https://platform.claude.com/docs/en/about-claude/pricing) |
| Anthropic | Claude Opus 5.6 | 4.00 | 0.20 (write 5.00) | 20.00 | 50% off | same |
| Anthropic | Claude Opus 5.5 | 4.00 | 0.20 (write 5.00) | 20.00 | 50% off | same |
| Anthropic | Claude Sonnet 5.6 | 2.00 | 0.10 (write 2.50) | 10.00 | 50% off | same |
| Anthropic | Claude Sonnet 5.5 | 2.00 | 0.10 (write 2.50) | 10.00 | 50% off | same |
| Anthropic | Claude Haiku 5.5 | 0.10 | 0.01 (write 0.125) | 0.50 | 50% off | same |
| Google | Gemini 4 Carbon | 4.00 | 0.20 (write 5.00) | 20.00 | 50% off | [aistudio.google.com/docs/pricing](https://aistudio.google.com/docs/pricing) |
| Google | Gemini 3.1 Pro (preview) | 2.00 | 0.20 | 12.00 | 50% off | same |
| Google | Gemini 3.8 Flash | 1.50 | 0.15 | 7.50 | 50% off | same |
| Google | Gemini 3.1 Flash-Lite | 0.25 | 0.025 | 1.50 | 50% off | same |
| Mistral | Mistral Large 4 | 0.70 | 0.07 | 2.10 | 50% off | [docs.mistral.ai/inference/pricing](https://docs.mistral.ai/inference/pricing) |
| Mistral | Mistral Small 4 | 0.15 | n/a | 0.60 | 50% off | same |
| Mistral | Ministral 3 8B | 0.15 | n/a | 0.15 | 50% off | same |
| DeepSeek | DeepSeek V4 Pro | 1.32 | 0.044 | 3.96 | none | [api-docs.deepseek.com/quick_start/pricing](https://api-docs.deepseek.com/quick_start/pricing) |
| DeepSeek | DeepSeek V4.1 Flash | 0.30 | 0.006 | 1.20 | none | same |
| Groq | gpt-oss-120b | 0.33 | 0.165 | 0.71 | 50% off | [console.groq.com/docs/models](https://console.groq.com/docs/models) |
| Groq | gpt-oss-20b | 0.17 | 0.085 | 0.36 | 50% off | same |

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
