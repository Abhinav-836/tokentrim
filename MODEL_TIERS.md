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

## Tier per model

| Model | Tier | Why |
|---|---|---|
| GPT-6.3 Astra | frontier | OpenAI's top model on its pricing page. |
| GPT-6.2 Sol, GPT-6.1 Terra | strong | OpenAI's mid models. |
| GPT-6 Luna | light | OpenAI's smallest, cheapest model. |
| Claude Fable 5.2, Claude Opus 5.5 | frontier | Anthropic's top models ([models overview](https://platform.claude.com/docs/en/about-claude/models/overview)). |
| Claude Sonnet 5.5 | strong | Anthropic's mid model, positioned for most production work. |
| Claude Haiku 5.5 | light | Anthropic's fastest, cheapest model. |
| Gemini 3.1 Pro (preview) | frontier | Google's top Gemini model ([models](https://ai.google.dev/gemini-api/docs/models)). |
| Gemini 3.5 Flash | strong | Google's mid model. |
| Gemini 3.1 Flash-Lite | light | Google's cost-focused model. |
| Mistral Large 4 | strong | Mistral's flagship, recommended by Mistral "for most tasks and coding". Not rated frontier. |
| Mistral Small 4, Ministral 3 8B | light | Mistral's cost-sensitive models. |
| DeepSeek V4 Pro | strong | DeepSeek's top model. |
| DeepSeek V4.1 Flash | light | DeepSeek's fast, cheap model. |
| gpt-oss-120b, gpt-oss-20b (Groq) | light | Open-weight models. Rated conservatively until checked against benchmarks. |

## Rules I follow

1. **When unsure, the lower tier.** A missed saving costs the user money. A bad downgrade costs them their product. The first customer I spoke to (see CUSTOMER_CONVERSATIONS.md) cared more about quality and security than about price, so the engine is built to be cautious.
2. **Unrated models are never suggested.** A model without a tier can still be the user's current model, but it is never a replacement.
3. **Same-provider option.** Switching vendor means a new contract, a new API key and new data-handling terms. The engine can be limited to the user's current provider.

## Still to do

The tiers above are based on each provider's own positioning of its models (flagship / mid / small), not yet on independent benchmarks. Day 4: check each tier against public leaderboards ([LMArena](https://lmarena.ai/leaderboard), [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models)), add the scores to this table, and move any model whose scores disagree with its tier.
