# Unit economics

Meterline is fictional, so the inputs below are my assumptions. They are marked **(A)**, and the last section says which of them matter most.

## What a customer is worth

| | |
|---|---|
| Typical bill bought through Meterline | $4,000 a month **(A)** |
| Meterline's margin on it, after giving the customer 20% off list | 15% **(A)** |
| Gross profit per customer | $4,000 × 15% = **$600 a month** |
| Monthly churn | 4% **(A)**, so a customer stays about 1 ÷ 0.04 = 25 months |
| Lifetime gross profit | $600 × 25 = **$15,000** |

A 15% margin means Meterline must buy capacity at about 32% below list: $100 at list is sold for $80, and 15% of $80 is $12, so it can cost at most $68.

## What a report is worth

| Step | Rate | From 1,000 reports |
|---|---|---|
| Finished report shows more than $1,000 a month to save | 20% **(A)** | 200 |
| That person asks for a call | 10% **(A)** | 20 |
| The call turns into a paying customer | 25% **(A)** | 5 |

So 0.5% of reports become customers, and one report is worth 0.5% × $15,000 = **$75** in lifetime gross profit. Spending no more than a third of that on finding customers allows **$25 a report**, or **$5,000 a customer**.

## What a customer costs, by channel

My time is counted at $25 an hour **(A)**, and a sales call with follow-up at $150. It takes 4 calls to win a customer, so $600 is added to every row.

| Channel | Cost per report | Per customer (÷ 0.5%, + $600) | Worth it? |
|---|---|---|---|
| Direct messages: 3 an hour, 30% finish a report | $25 ÷ 0.9 = $28 | $6,200 | No at the average rate. Yes when aimed only at people with large bills: at double the conversion it is $3,400 |
| Posts and Show HN: 10 hours, 100 reports | $2.50 | $1,100 | Yes, but it cannot be repeated every week |
| Shared links | about $0 | $600 | Yes, the best one |
| Meterline's own leads and invoices | about $1 | $800 | Yes |
| Search ads: $4 a click **(A)**, 40% finish | $10 | $2,600 | Yes, if the rates above hold. Not before they are measured |

The AI feature costs at most $0.0046 a report, which is too small to matter.

## What must be true for $1M ARR in 18 months

I count ARR as **gross profit**, not the customer's whole bill, because most of that bill goes to the model providers.

- $1,000,000 ÷ 12 ÷ $600 = **139 active customers**.
- With 4% churn, adding *n* customers a month leaves *n* × (1 − 0.96¹⁸) ÷ 0.04 = 13.0 × *n* after 18 months. So *n* = **10.7 a month**, or about 192 in total.
- At 0.5% per report, that is **about 2,140 finished reports a month**, every month from the first.

If ARR counted the whole bill instead, 21 customers would be enough. That number looks better and says less.

2,140 a month is hard for a free tool with no ad budget. One of these has to change:

1. **Bigger customers.** At $10,000 a month each, 56 are enough, and about 860 reports a month.
2. **More calls from good reports.** At 20% instead of 10%, about 1,070 reports a month.
3. **Links that spread.** If every four finished reports bring one more, a third of the volume is free.

## Which assumptions I would check first

1. **The margin.** At 7% instead of 15%, a report is worth $35 and every paid channel stops working. Only Meterline's supply contracts can answer this.
2. **Report to call.** The first 200 finished reports will show it.
3. **The $4,000 bill.** My first conversation was with someone paying about $140 a month. He is a user, not a customer. If most visitors look like him, the tool builds a name but not revenue.
