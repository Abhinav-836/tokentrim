# Metrics

## North Star: qualified saving found per week

**The total monthly saving in reports that someone saved or shared that week**, leaving out reports under $50.

- It counts value delivered. A visitor who gets no useful answer adds nothing.
- Saving a report is a small vote that the number was believed.
- It grows with better advice and with better-suited visitors, and both lead to Meterline's customers.

Daily active users would be the wrong choice. Nobody should need this tool every day: a good result is one visit, a change in production, and a return when prices move or the product grows.

One 50-million-request report could distort the total, so each report counts for at most $10,000.

## Three numbers that move it

1. **Finish rate:** finished reports ÷ visitors who start the form. Low means the form asks for something people do not know, probably token counts.
2. **Keep rate:** reports saved, shared or emailed ÷ finished reports. Low means the answer is not believed or not useful.
3. **Spread:** new finished reports that began on a public link ÷ public links created. This is the only free growth in the plan.

## What I would measure first

The database already gives reports saved, saving per report, requests for a call and price-alert signups. The gap is everything before a save. In order:

1. `form_started` and `report_finished`, with the number of workloads and the verdict (high, normal, low). No company names or volumes.
2. `report_saved`, with the button that was used.
3. `shared_report_opened` and `started_from_shared`, for spread.
4. Which field a visitor was in when they left the form.
5. How often "our guess" values are edited. If most are, the plain-English box is making work instead of saving it.

I would send these to my own table through one small endpoint, without cookies.

## The number that changes direction

**If the keep rate is under 10% after 200 finished reports, I stop adding features and call 10 of the people who left.** At that rate the tool is a curiosity, and more traffic would only hide it.

If the keep rate is healthy but **fewer than 1 in 20 finished reports shows more than $1,000 a month to save**, the tool works and the audience is wrong for Meterline. Then the channel changes, not the product: fewer subreddits, more of Meterline's own leads.
