# Customer Conversations

Real conversations with people who pay for LLM APIs or AI subscriptions. Names are reduced to initials.

**How far to trust these:** Conversation 1 is with a founder outside my circle. Conversations 2 and 3 are with my own teammates at Kavorin Tech, they are short, and both people mainly pay for a ChatGPT subscription and not for an API. I count them as weak evidence. They are here because they changed something, not because they prove demand.

**How these were captured:** For conversation 1, I took notes during each call and wrote them up within minutes of hanging up. I tried to record the first call, but the recording failed, so the quotes below are written from memory straight after the call. Where I'm sure of the wording they're in quotation marks. Where I only remember the meaning, they're marked *(paraphrase)*. Conversations 2 and 3 were recorded and both people knew it. Their quotes come from the recordings, with small slips of speech cleaned up.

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

## Conversation 2: HR

| | |
|---|---|
| **Date** | 24 Dec 2026, recorded call, 3 min 21 s |
| **Who** | HR, computer science student and developer. **Co-founder of Kavorin Tech with me, so not an independent voice** |
| **Company stage** | Kavorin Tech: early-stage software startup, started in 2026 |
| **Models used** | ChatGPT subscription, for coding, debugging, learning, research and building software projects. He called it "Plus" on the call. At the price he gave, it is ChatGPT Go |
| **Monthly AI spend** | About $5 (about ₹399), a subscription |

**What he told me**

- He would rather pay one fixed subscription than pay per API request.
- He chose ChatGPT for response quality, coding ability, accuracy, speed and ease of use.
- He has tried free alternatives, but never seriously compared their price and performance.

**Quotes**

1. "I mostly prefer subscription-based services rather than paying for individual API requests."
2. "Cost optimization has not been my main priority yet."
3. "If it offered similar quality at a lower price, I would definitely consider switching."

**What surprised me**

He builds software with AI every day and still has no API bill to cut. I had assumed that anyone building with AI pays for an API. A person can depend on these models and never see a token price.

**What I changed in TokenTrim**

The first screen now says that the tool checks API bills, not subscriptions such as ChatGPT Plus. Before this, someone like HR would have reached "tokens in, per request" before finding out that the tool was not for him.

---

## Conversation 3: SP

| | |
|---|---|
| **Date** | 24 Dec 2026, recorded call. The recording starts at the second question and runs 1 min 17 s |
| **Who** | SP, **a teammate of mine at Kavorin Tech, so not an independent voice** |
| **Company stage** | Kavorin Tech: early-stage software startup, started in 2026 |
| **Models used** | ChatGPT subscription for daily work, plus free AI tools for basic tasks |
| **Monthly AI spend** | About $20, with little on separate API services |

**What he told me**

- He tried several AI tools first and stayed with ChatGPT because it suited his daily work best.
- He already saves money in his own way: free tools for basic tasks, the paid one for the rest.
- What would hold him back from a cheaper model is reliability and whether it fits his workflow.

**Quotes**

1. "Currently, I don't spend much on separate API services."
2. "I also considered its features, flexibility and overall user experience."
3. "If a cheap alternative could meet my requirement without compromising quality, yeah, I would be open for switching."

**What surprised me**

He already does by hand what TokenTrim calls routing: easy work goes to something free, hard work to the paid model. I had added that step from reading about it, with an assumed 30% share, and had not heard anyone describe doing it.

**What I changed or will change in TokenTrim**

Nothing in the numbers. One person sorting his own tasks does not tell me what share of a company's requests is simple, so the 30% stays marked as an assumption. It does make routing the step I would explain first, because people already understand it.

---

## What the three add up to

- **Quality comes before price for all three.** Each would switch only if the cheaper model is as good or as safe. This is why TokenTrim never suggests a model below the quality level someone picks.
- **I have not yet spoken to my real target user:** a startup paying $500 or more a month for an API. MKP pays about $140 across everything, and HR and SP mostly pay for subscriptions. That is the biggest gap in this project, and the next ten conversations should be with people who have an API invoice.
