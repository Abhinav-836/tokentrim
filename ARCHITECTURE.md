# Architecture

```mermaid
flowchart LR
  subgraph Browser
    F[Workload form<br/>localStorage] --> E[Cost engine]
    E --> R[Results page]
    P[Plain-English box]
  end
  P -->|text| I["/api/intake"]
  I -->|prompt + schema| G[Groq<br/>gpt-oss-120b]
  G -->|JSON| I
  I -->|checked lines, guesses marked| F
  R -->|form lines| S["/api/reports"]
  S -->|recomputed by the same engine| D[(Postgres<br/>Neon)]
  R -->|email + report id| L["/api/leads"]
  L --> D
  L -->|link| M[Resend]
  D --> U["/r/id<br/>public report"]
  D --> O["/r/id/opengraph-image"]
  I -.->|visitor limit, daily budget| D
```

## How an input becomes a report

1. The form keeps numbers as typed text. `parseDraft` is the only way from there to a `WorkloadLine`, so a half-typed field is an error and never a zero.
2. `analyseWorkload` prices each line today, then applies five steps in a fixed order: cheaper model, routing, prompt caching, batch, committed capacity. Each step starts from what the last one left, which is why the savings always add up to the total.
3. The browser does this by itself. Nothing is sent until the visitor saves.
4. On save, the browser sends the **form lines, not the results**. The server runs the same engine again and stores that. A made-up saving cannot be published under our name.
5. The report is stored as a snapshot. If a price changes next month, a link sent today still shows what the sender saw.
6. Workload names are dropped before saving, because people type company names in them. Contact details go to `leads`, which no public page reads.

## Why this stack

| Choice | Reason | What I gave up |
|---|---|---|
| Next.js 16, TypeScript strict | Form, API, server-rendered public page and share image in one deploy, and one engine shared by browser and server | More framework than a calculator needs. Vite with a small API would have started faster |
| Postgres on Neon, plain SQL | Limits need atomic "add one and tell me the total". Four tables do not need an ORM. The HTTP driver suits short serverless calls | No generated types for rows |
| PGlite for development and tests | The tests run the real SQL with no account and no Docker | A 10-second test file instead of an instant one |
| Groq, `gpt-oss-120b` | Fast (0.4 to 2 seconds in live runs), cheap, strict JSON schema | A smaller choice of models |
| Plain CSS, one file | About 160 lines cover four screens | No ready-made components |

## What the LLM may cost and how long it may take

- **Per call:** at most $0.0043, counting every character as a token and the longest reply allowed.
- **Per day:** $2, against the brief's limit of $5. The worst case is booked in one SQL statement *before* the call, so parallel requests cannot overshoot. At the cap, the box says the day's budget is used and the form carries on.
- **Per visitor:** 8 readings in 10 minutes, 20 saved reports an hour, 5 emails an hour. One inbox gets at most 3 emails a day, whoever asks.
- **Input:** 2,000 characters, checked in the browser and again on the server.
- **Time:** 8 seconds for the first model and 8 for the fallback, inside a 20-second function. Then a message, and the form is still there.
- Visitor addresses are stored only as a keyed hash.

If the database cannot be reached, the plain-English box refuses to call the model. Not knowing how much has been spent is treated the same as having spent it all.

## At 10,000 reports a day

That is 7 a minute on average, perhaps 60 in a busy one. In the order things would break:

1. **The $2 budget.** It pays for about 460 readings at the worst-case price. Booking the worst case and refunding the difference after each reply would stretch it several times over. Then raise the cap on purpose.
2. **Email.** 2,000 emails a day is past a free plan, and a slow provider holds the request open. I would write emails to an outbox table and send them from a scheduled job with retries.
3. **Storage.** A report is about 7 KB of JSON, so 70 MB a day and 26 GB a year. I would store the form lines and a price-list version instead (under 1 KB) and compute the page from those.
4. **Reads.** A saved report never changes, so `/r/[id]` and its image can be cached at the edge for good. A link that goes viral then costs one database read.
5. **Old limit rows.** `rate_limits` grows by one row per visitor and rule. A daily delete of rows older than a day keeps it small.

The engine is not on this list. It runs in the browser, and a report takes under a millisecond on the server.
