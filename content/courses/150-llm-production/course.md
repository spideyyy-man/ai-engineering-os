---
title: LLMs in Production
topic: Production
level: Advanced
description: Evaluate, serve and monitor LLM features without surprises in quality or cost.
tags: Evals, Latency, Cost
---

# Quiz

## What should you do before trusting a model as a grader?

- [x] Compare its grades with human labels
- [ ] Use the largest model you can afford
- [ ] Ask it to explain each grade
- [ ] Give it a scale from 1 to 100

> Only a comparison with human judgement shows whether the grader is right. A large model with good explanations can still be wrong in a consistent way.

## A new prompt passes 43 of 50 cases, and the old one passed 41. What should you do next?

- [ ] Release it, because it is better
- [ ] Reject it, because a gain of 2 cases is always luck
- [ ] Run the old prompt again until it passes 43
- [x] Read the cases that changed and add more like them

> A gain of two cases can be luck, and it can also be real. The changed cases show what the new prompt does differently, and more of them make the result clearer.

## Input costs 2 dollars and output 10 dollars per million tokens. What do 1,000 input and 500 output tokens cost?

- [ ] 0.0030 dollars
- [x] 0.0070 dollars
- [ ] 0.0110 dollars
- [ ] 0.0180 dollars

> Input is 1,000 x 2 / 1,000,000 = 0.002 and output is 500 x 10 / 1,000,000 = 0.005. The answer 0.0110 swaps the two prices.

## Users wait 8 seconds in front of an empty screen before a long answer appears. What helps most at once?

- [ ] A shorter system prompt
- [ ] Processing requests in batches
- [x] Streaming the answer
- [ ] Retrying after 4 seconds

> With streaming, the user starts reading after the first token instead of waiting for the last one. A retry would start again from zero.

## The average response time is 2 seconds, and p95 is 11 seconds. What does this tell you?

- [ ] 95% of requests take 11 seconds
- [ ] The measurement must be wrong
- [ ] A user waits about 11 seconds in 95% of visits
- [x] One request in twenty takes 11 seconds or longer

> The 95th percentile is the point that 95% of requests do not exceed. The average hides the slow 5%.

## Which error is worth retrying?

- [ ] Invalid request
- [x] Rate limit reached
- [ ] Wrong API key
- [ ] Unknown model name

> A rate limit passes with time. The other three fail in the same way until you change something.

## Why add a random delay to retries?

- [ ] It hides the error from the user
- [ ] It makes each retry a little shorter on average
- [ ] It keeps the retries in the right order
- [x] It stops all clients from retrying at once

> If everyone retries at the same moment, the service is overloaded again. The delay is often shorter too, but that is not the reason.

## You want to release a new prompt safely. What comes first?

- [x] Running the evals on it
- [ ] Sending it to 5% of the users
- [ ] Deleting the old prompt
- [ ] Changing the model at the same time

> Evals find obvious problems before any user sees them. Then a small share of users shows what the evals missed, with the old prompt ready to come back.

## A trace shows a root span of 6 s with three steps that ran one after another: search 0.5 s, tool 1.0 s, model 4.3 s. Where do you start to save time?

- [ ] The root span, because it is the longest
- [ ] The tool, because outside services are usually slow
- [x] The model call, because it has the largest self time
- [ ] The search, because everything else waits for it

> The root contains the other steps, and only 6 - 5.8 = 0.2 s is its own. The model call takes 4.3 s, so a shorter answer or a faster model saves the most.

## You want traces of a health chatbot to explain slow requests. What do you record?

- [ ] The full messages, because the tracing tool needs a password
- [x] Timings, token counts, model and status, without the messages
- [ ] The full messages, with the user ID replaced by its hash
- [ ] Nothing, because health data must never be traced

> Slowness can be explained without a word of the conversation. Hashing the ID does not help when the messages themselves can identify the person.

## A prompt is 20,000 tokens long and starts with the current time in seconds. What does a prompt cache do for it?

- [ ] It skips the time and reads the rest
- [ ] It returns the answer from the last request
- [x] It never finds a match, and writing may cost extra
- [ ] It works well, because only one line is different

> A cache needs an identical start. If the first line differs, everything after it is processed again.
