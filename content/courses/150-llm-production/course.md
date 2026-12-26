---
title: LLMs in Production
topic: Production
level: Advanced
description: Evaluate, serve and monitor LLM features without surprises in quality or cost.
tags: Evals, Latency, Cost
---

# Quiz

## What should you do before trusting a model as a grader?

- [x] Compare it with human labels
- [ ] Raise its temperature
- [ ] Fine-tune it
- [ ] Give it a 1–100 scale

> Only a comparison with human judgement shows whether the grader's scores mean anything.

## What most improves how fast a chat answer feels?

- [ ] Longer prompts
- [x] Streaming
- [ ] A larger model
- [ ] More logging

> With streaming, the user starts reading after the first token instead of waiting for the last one.

## Why watch the 95th percentile of latency?

- [ ] It is always lower
- [ ] Providers bill by it
- [x] Averages hide slow requests
- [ ] It measures quality

> One request in twenty is slower than the 95th percentile, and an average can hide that.

## Which error is worth retrying?

- [ ] Invalid request
- [x] Rate limit reached
- [ ] Wrong API key
- [ ] Unknown model name

> A rate limit passes with time. The other three fail in the same way until you change something.

## Input costs 2 dollars and output 10 dollars per million tokens. What do 1,000 input and 500 output tokens cost?

- [x] 0.0070 dollars
- [ ] 0.0120 dollars
- [ ] 0.0015 dollars
- [ ] 0.0700 dollars

> Input is 1,000 x 2 / 1,000,000 = 0.002 and output is 500 x 10 / 1,000,000 = 0.005.

## Why add a random delay to retries?

- [ ] To save tokens
- [ ] To hide the error
- [ ] To make logs shorter
- [x] So clients do not all retry at once

> If everyone retries at the same moment, the service is overloaded again.

## The current time is in the first line of a long prompt. What does the prompt cache do?

- [ ] It saves the most money
- [ ] It ignores the time
- [ ] It returns the old answer
- [x] It never finds a match

> A cache needs an identical start. If the first line differs, everything after it is processed again.
