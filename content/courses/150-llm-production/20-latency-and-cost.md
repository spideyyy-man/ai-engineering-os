---
title: Latency and cost
minutes: 9
---

A demo with one user feels fast and costs a few cents. With 100,000 requests a month, the same design can be slow for thousands of people and cost more than the feature earns.

Both problems come from tokens, so you can estimate them before you build.

## Where the time goes

- **Time to first token**: the request waits, and the model reads the whole prompt. A long prompt makes this longer.
- **Writing time**: the model writes one token after another. Twice as many output tokens take about twice as long.

Users feel the time to first token most, so **stream** the answer: show each part as it arrives. The total time stays the same, but people can start reading.

Models that reason before they answer write extra tokens first. You usually pay for them as output, and the user waits while they are written.

## Worked example

A chat request has 2,000 input tokens and 300 output tokens. Assume example prices of 1 dollar per million input tokens and 5 dollars per million output tokens:

- Input: 2,000 x 1 / 1,000,000 = 0.0020 dollars.
- Output: 300 x 5 / 1,000,000 = 0.0015 dollars.
- Total: 0.0035 dollars, or 350 dollars for 100,000 requests.

If the first token takes 0.5 seconds and the model writes 60 tokens per second, the full answer takes 0.5 + 300 / 60 = 5.5 seconds. Halving the output saves 2.5 seconds; halving the input mostly saves money.

```check
This feature is too slow, and its cost is fine. Which change shortens the full answer most?
- [ ] Cut the prompt from 2,000 to 1,000 tokens
- [ ] Send requests in a batch overnight
- [ ] Stream the answer to the user
- [x] Ask for answers of about 100 tokens
> 200 fewer output tokens save 200 / 60 = 3.3 seconds of the 5.5. A shorter prompt can only shorten the first 0.5 seconds. Streaming makes the wait feel shorter, but the last word arrives at the same time.
```

## Useful levers

| Lever | Helps speed | Helps cost | The price you pay |
|---|---|---|---|
| Smaller model | yes | yes | Quality may drop, so run your evals |
| Shorter output | yes | yes | Less detail |
| Prompt caching | for long prompts | yes | The start of the prompt must stay the same |
| Batch processing | no | often half price | Results can take up to a day |
| Steps in parallel | yes | no | Only for steps that do not depend on each other |
| Streaming | feels faster | no | You cannot check the full text before it is shown |

Try them in this order: first remove work that nobody needs, then choose the smallest model that passes your evals, and then tune the rest.

## Averages hide slow requests

Sort 100 requests by how long they took. The 50th is the **median**, or p50, and the 95th is the **95th percentile**, or p95. Five requests in 100 were slower than that.

Look at p95, not just the average. The average hides the slow requests people complain about.

```check
A page makes 3 model calls at the same time and waits for all of them. Each is slow in 5% of cases, independently. How often does the page feel slow?
- [x] In about 14% of cases, because one slow call is enough
- [ ] In 5% of cases, because the calls run at the same time
- [ ] In about 1.7% of cases, because the risk is shared
- [ ] In 0.01% of cases, because all three must be slow
> All three are fast in 0.95 x 0.95 x 0.95 = 86% of cases, so 14% have at least one slow call. The more calls a page needs, the more often users meet the slow tail.
```

## Common mistakes

- Putting the date or the user's name at the top of a long prompt. A prompt cache needs an identical start, so put the changing parts last.
- Sending the whole chat history every time without a limit.
- Setting no spending limit. One loop with a bug can be costly.
- Counting only the price per token. A cheap model that needs three tries can cost more than a good one that needs one. Compare the cost per **finished task**.

# Objectives

- estimate the cost and the response time of a request from its token counts
- choose the lever that fits a speed problem or a cost problem
- compute p95, and explain why the average is not enough

# Exercise

Write `percentile(values, p)` using the nearest-rank method: sort the numbers from small to large and take the one at position `p * n / 100`, rounded up, counting from 1. `n` is how many values there are, at least 1, and `p` is a whole number from 1 to 100. Do not change the input list.

```python starter
import math


def percentile(values, p):
    values.sort()
    return values[len(values) * p // 100]
```

```python solution
import math


def percentile(values, p):
    position = math.ceil(p * len(values) / 100)
    return sorted(values)[position - 1]
```

```python checks
percentile([100, 9, 20], 50)  # => 20
percentile([3, 1, 2, 5, 4, 9, 7, 6, 8, 50], 95)  # => 50
percentile([3, 1, 2, 5, 4, 9, 7, 6, 8, 50], 50)  # => 5
percentile([4, 8, 6, 2], 10)  # => 2
percentile(list(range(1, 101)), 7)  # => 7
(times := [3, 1, 2], percentile(times, 50), times)[-1]  # => [3, 1, 2]
```

# Hints

- `values.sort()` changes the caller's list. `sorted(values)` returns a new one.
- Round up with `math.ceil`. The formula counts positions from 1 and lists count from 0, so subtract 1 at the end. With `round`, a small `p` can give position 0, and then index -1 silently returns the largest value.
- Multiply before you divide. `7 / 100 * 100` is 7.000000000000001 in Python, which rounds up to 8.

# Learn more

- video | [Building LLM Applications for Production](https://www.youtube.com/watch?v=spamOhG7BOA) | Chip Huyen | A talk on the main challenges of running LLMs in production.
- read | [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) | Claude documentation | How one provider's cache works, with prices and limits.
