# Landing copy

The hero and the questions are live on the home page. The social proof is **mocked** and is not on the site.

## Hero

> **Find out what your LLM bill should be.**

## Subheadline

> Tell us which models you call and how often. See today's cost, cheaper models that meet your quality bar, and the discounts you are missing.

## Call to action

- Main button: **Check my bill**
- For someone who wants to look first: **Fill in an example workload**

## Social proof (MOCKED, written for this exercise, not real people or companies)

> *"We were paying a frontier model to sort support tickets. The report found it in two minutes."*
> Mocked quote, CTO of a 12-person SaaS company

> *Mocked counter:* "$1.2M in yearly LLM spend checked so far"

I would only publish a counter like this from real saved reports, and a quote only with the person's permission.

## Questions

The live text is in [`src/data/faq.ts`](src/data/faq.ts).

**Is my data stored?**
Not unless you save a report. The numbers are worked out in your browser. If you create a public link or ask for an email, we store the report, and your email, company and role in a separate table that no public page reads. Text you type in the plain-English box goes to Groq to be read, and we keep none of it.

**How accurate is this?**
The arithmetic is exact for the volumes you enter, using list prices from each provider's own page. The savings rest on assumptions, such as a 90% cache hit rate and 30% of requests being simple. Every report lists them. If you already have a negotiated discount, your real saving is smaller.

**How do you decide that a cheaper model is good enough?**
Each model has a tier based on public benchmarks and its provider's documentation. We only suggest models at or above the tier your task and quality setting need. It is a shortlist to test, not a promise: run your own examples through a model before you switch.

**What is the catch?**
Meterline sells committed LLM capacity, and hopes some people with large bills will want a call. The report shows that part of the saving separately, and every other step is something you can do without us.

**Do you need my API keys or invoices?**
No. You need rough monthly requests and average tokens in and out. Your provider's usage page shows both.
