# Retro

## 1. The hardest bug I hit, and how I found it

The hardest one did not look like a bug. On 22 December every test was passing. I was reading my own example report as if I were a customer, and one line made no sense: someone running Claude Haiku was told to move to OpenAI's GPT-6 Luna, for a saving of nothing.

The first things to rule out were the prices and the quality tiers, because a wrong number in either would explain it. Both were right. The official pages list the two models at the same price, $0.10 in and $0.50 out per million tokens, and both belong in the light tier. So the data was fine and the logic had to be the problem.

The engine was doing exactly what it was told: find the cheapest model that is good enough. Nothing said what to do when two models tie, so the first one in the price list won, and OpenAI is listed first. In real life that advice costs money. A new provider means a new contract, a new key, new data terms and testing everything again.

The fix was one rule: on a tie, stay with the provider the user already has. There is now a test for it. What stayed with me is that all the tests were green because nobody had asked this question. Reading the output like a customer found it in a minute.

## 2. A decision I reversed

On 20 December I put Mistral Large 4 in the "strong" tier, because Mistral presents it as its flagship. A day later I checked every tier against the Artificial Analysis Intelligence Index. Mistral Large 4 scores 24, the same as GPT-6 Luna, one of the smallest models on my list. I moved it down to "light".

This made my own tool look worse. For a chat workload of 100,000 requests a month, it used to suggest Mistral Large 4 at $112. Now it suggests GPT-6.1 Terra at $200. The saving on the screen is smaller, and a big saving is what makes people share a report.

Two things changed my mind. The first was the benchmark: "flagship" only tells you where a model stands inside its own company. The second was my first customer conversation. MKP had tried a cheaper self-hosted model and gone back, because the quality and security were not good enough for him. For someone like that, a bad suggestion costs far more than a missed saving. He would switch, get worse answers, and never trust the tool again.

The rule since then is: when unsure, use the lower tier. I would make the same choice again. Three models still have no published score, and MODEL_TIERS.md marks them as unverified instead of hiding it.

## 3. How the intake prompt evolved

In version 1, the model returned the workload and a list of the values it had guessed. This input broke it:

> "Support chat on Claude Sonnet 5.6, 6,000 messages a day, 1,800 tokens in and 350 out…"

Every number came back right, and every one was marked as a guess, although all of them are in the sentence. A form with seven warnings on correct values teaches people to ignore warnings.

The easy fix was a stricter instruction. It would still have trusted the model to judge itself, so that question was taken away from it. Code now compares each number with the visitor's text. If the number is there, or is the product of two that are, it counts as given. Everything else is marked "our guess". The model still judges only what code cannot: the kind of task and the quality needed.

The example printed in the brief broke version 3 on the last morning. "GPT-4-class models" became OpenAI's smallest model, and the nightly tagging job was put on Claude, which the sentence never mentions. The model now sees the size of each model, and code refuses to move a line to a company the visitor did not name. A last check then showed "a nightly job that tags 200k tickets" counted once a month, so version 5 says that a nightly amount is per day.

The lesson is about testing. Version 3 had read ten descriptions correctly, but they were all written by the same side that wrote the prompt.

## 4. How I used AI coding tools

I used Claude, by Anthropic, for most of this project. It wrote most of the code and the tests, and the first drafts of these documents, including this one. It also ran the checks and clicked through the pages in a browser. I set the direction, tried the app on my own computer, pushed the commits and made the customer calls. So this repo shows what I can ship with an AI tool, and not how fast I type code.

I did not trust it with three things. The customer conversations: those had to be real people, and where two of them are my own teammates, the file says so. My keys and passwords: I typed them myself. And its word that something works: the prices have sources, the arithmetic has tests, and the live site was checked after each deploy.

One time it was wrong was the intake prompt. After ten test descriptions passed, version 3 was treated as finished and documented as reading all of them correctly. Going back to the brief and running its own example on the live site showed that it was not finished at all: wrong model size, wrong company, and a long system prompt ignored. Nothing had crashed and every test was green.

What I would do differently is ask for less at once. Large steps are quick to produce and slow to understand, and I have to be able to explain every one of them.

## 5. Self-rating

- **Discipline: 7/10.** I committed on six days in a row and wrote a log entry for each day, but the first day was only reading, and the customer conversations should have started then instead of being the last thing open.
- **Code quality: 7/10.** The cost engine is small, typed and tested without any AI in it, but an AI tool wrote most of it, so I will not claim more than I can explain line by line.
- **Design sense: 7/10.** The struck-out bill says what the product does in one glance and still works as a link preview, though I have not watched a stranger use the form.
- **Problem-solving: 7/10.** The bugs I am happiest about were found by reading results as a customer would, but two of them were only found late in the week.
- **Product thinking: 6/10.** I know who should use this and why, and I turned down features that would only look good. But I have not yet spoken to a team that pays $500 or more a month for an API, which is the most important gap in this submission.
