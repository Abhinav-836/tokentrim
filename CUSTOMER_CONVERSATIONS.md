# Customer Conversations

Real conversations with people who pay for LLM APIs or AI subscriptions. Names are reduced to initials.

**How these were captured:** I took notes during each call and wrote them up within minutes of hanging up. I tried to record the first call, but the recording failed, so the quotes below are written from memory straight after the call. Where I'm sure of the wording they're in quotation marks. Where I only remember the meaning, they're marked *(paraphrase)*.

---

## Conversation 1: MKP

| | |
|---|---|
| **Date** | 20 Dec 2026, phone call, 6 min 21 s |
| **Who** | MKP, founder and managing director |
| **Role and background** | About 30 years in corporate roles, now building his own company |
| **Company stage** | Early-stage private limited company that builds AI-powered software for businesses |
| **Models used** | ChatGPT / OpenAI for everyday work, Claude for client and product work, Gemini as a fallback when either of the others is unavailable |
| **Monthly AI spend** | About ₹12,000 a month (roughly $140), across all three providers |

**What he told me**

- His team uses AI "for all the purposes": internal work, client projects and their own products.
- He had a full year of ChatGPT free, so until recently his bill was low. That year has just ended, and this month his AI spend came to about ₹12,000.
- He has tried to cut cost by moving to a local, self-hosted model. He stopped because it wasn't as good as the paid models, and because he felt it was less secure and carried more risk *(paraphrase)*.
- Before anything is pushed to production, his own software or a client's, it goes through 15 layers of security checks.

**Quotes**

1. "Yes, I will try the tool." He asked me to send it to his phone number when it's ready.
2. "Show me the thing you are making, and I will use it."
3. "Anything that you require, call me. I'm here with all the things you need."
4. Local models aren't as good as the paid ones, and they aren't secure enough *(paraphrase)*.

**What surprised me**

- **The cost jumped from a free plan to a real bill in a single month.** He didn't grow into the spend slowly: a free year ended, and a bill appeared overnight. That moment, the first real invoice, is exactly when someone would go looking for a tool like this.
- **For him, security and risk matter more than price.** Someone with 15 layers of security checks won't switch to a cheaper model just because it saves money. The cheaper option has to be as trustworthy as the one he uses now.
- **He uses three providers, each for a different job.** I had assumed a team picks one provider and optimises within it.

**What I changed or will change in TokenTrim**

1. **Mixed-provider workloads are a first-class case.** One report has to cover OpenAI, Anthropic and Gemini lines together, because that is how a real small team works. The multi-line input already supports this. I'll make the example workload a three-provider mix.
2. **Quality and trust come before savings in the recommendations.** The "must stay frontier" quality setting is not an edge case, it's this user's default. A downgrade is never suggested across the quality tier he chose. Each suggestion shows why the cheaper model is judged good enough, with the benchmark source next to it.
3. **No self-hosted models in the "cheaper models" step.** He already tried that route and rejected it for quality and security. The open-weight option stays limited to hosted providers (Groq/Together), and the report says so plainly.
4. **The report can be sent to a phone, not only to email.** He asked for it on WhatsApp. For the MVP it stays email plus a shareable link (which can be pasted into WhatsApp), and the share preview has to look right in WhatsApp.
5. **Rupees next to dollars.** He thinks of his bill in ₹. The results page shows both.

**Open question I didn't ask (next time):** how much of the ₹12,000 is API usage and how much is ChatGPT/Claude subscriptions. TokenTrim only optimises API spend, so the intake should ask for that split.

---

## Conversation 2

*To do: contact from the LinkedIn post or the email outreach (sent 19 Dec).*

## Conversation 3

*To do.*
