# Model quality tiers

The cost engine only suggests a cheaper model if it is good enough for the task. Each priced model gets one tier, in [`src/data/tiers.ts`](src/data/tiers.ts):

| Tier | Meaning |
|---|---|
| **frontier** | The provider's best reasoning and coding model. |
| **strong** | Reliable for most production work: support chat, RAG answers, summaries, most code. |
| **light** | Good for simple, well-defined tasks: classification, extraction, short chat. Not trusted for code or agents. |

## Which models can replace which

| User's quality need | Task | Lowest tier TokenTrim will suggest |
|---|---|---|
| Must stay frontier | any | frontier |
| Good enough | any | strong |
| Cheapest | chat, classification/extraction, summarisation, RAG/Q&A | light |
| Cheapest | code generation, agentic | strong |

A cheaper model is suggested only if it meets that tier **and** costs less for the user's exact token mix (input and output priced separately, because the ratio changes which model is cheapest).

When a "good enough" line is not code or agents, the **routing** step also sends an assumed 30% of requests to a light model from the same provider. It never applies to "must stay frontier".

If two qualifying models cost the same, TokenTrim picks the provider the user is already with.

## Tier per model

Checked against the [Artificial Analysis Intelligence Index](https://artificialanalysis.ai/leaderboards/models) on 2026-12-21, and again on 2026-12-22 for the three models added that day. The index lists each model at its highest reasoning setting ("Max"/"High"), so real-world scores at default settings can be lower; that is one more reason to round down.

**Bands:** frontier = 55 or more, strong = 40–54, light = below 40. A model with no published score keeps the tier its provider's positioning suggests and is marked *unverified*. For those models the source is how the provider presents them on its own page, linked per model in [PRICING_SOURCES.md](PRICING_SOURCES.md), and the placement is my judgement.

| Model | Index | Tier | Note |
|---|---|---|---|
| Claude Opus 5.6 | 65 | frontier | Added 2026-12-22. |
| Claude Fable 5.2 | 62 | frontier | |
| GPT-6.3 Astra | 61 | frontier | |
| Claude Sonnet 5.6 | 59 | frontier | Added 2026-12-22. A mid-size model by price, but over the 55 line. The score is at maximum effort, which uses far more output tokens, so test it at your own settings. |
| Claude Opus 5.5 | 55 | frontier | |
| Gemini 4 Carbon | 55 | frontier | Added 2026-12-22. |
| GPT-6.2 Sol | 54 | strong | Just below the frontier band. |
| Claude Sonnet 5.5 | 52 | strong | |
| GPT-6.1 Terra | 47 | strong | |
| DeepSeek V4.1 Flash | 38 | light | |
| Claude Haiku 5.5 | 34 | light | |
| GPT-6 Luna | 24 | light | |
| Mistral Large 4 | 24 | light | **Moved from strong to light on 2026-12-21.** It is Mistral's flagship, but scores the same as GPT-6 Luna. |
| Gemini 3.1 Pro (preview) | n/a | frontier *(unverified)* | Not on the leaderboard yet; below Gemini 4 Carbon in Google's line-up. |
| Gemini 3.8 Flash | n/a | strong *(unverified)* | No score found. Replaced Gemini 3.5 Flash, which left Google's price page. |
| Gemini 3.1 Flash-Lite | n/a | light | |
| DeepSeek V4 Pro | n/a | strong *(unverified)* | Listed with no score. |
| Mistral Small 4, Ministral 3 8B | n/a | light | Listed with no score. |
| gpt-oss-120b, gpt-oss-20b (Groq) | n/a | light | No score shown; kept at light. |

### What changed because of the check

Moving Mistral Large 4 to light changed the engine's answer for a typical "good enough" chat workload (100k requests, 1,000 tokens in, 200 out). It used to suggest Mistral Large 4 ($112/month); it now suggests GPT-6.1 Terra ($200/month). The saving shown is smaller, but it no longer recommends a model that scores like a small one.

## Rules I follow

1. **When unsure, the lower tier.** A missed saving costs the user money. A bad downgrade costs them their product. The first customer I spoke to (see CUSTOMER_CONVERSATIONS.md) cared more about quality and security than about price, so the engine is built to be cautious.
2. **Unrated models are never suggested.** A model without a tier can still be the user's current model, but it is never a replacement.
3. **Same-provider option.** Switching vendor means a new contract, a new API key and new data-handling terms. The engine can be limited to the user's current provider.

## Still to do

Re-check the three *unverified* models when Artificial Analysis publishes their scores, and add a second source ([LMArena](https://lmarena.ai/leaderboard)) for models near a band edge (GPT-6.2 Sol at 54, Claude Opus 5.5 at 55).
