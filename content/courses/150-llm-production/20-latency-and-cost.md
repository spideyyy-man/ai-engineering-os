---
title: Latency and cost
minutes: 10
---

Users feel **time to first token** most, so stream the answer. Total time then depends mostly on how many tokens are written.

Useful levers:

- Use the smallest model that passes your evals.
- Ask for shorter output.
- Cache the stable start of long prompts, if the provider supports it.
- Batch work that does not need an instant answer.

Look at the 95th percentile, not just the average. The average hides the slow requests people complain about.

## Worked example

A chat request has 2,000 input tokens and 300 output tokens. Assume example prices of 1 dollar per million input tokens and 5 dollars per million output tokens:

- Input: 2,000 x 1 / 1,000,000 = 0.0020 dollars.
- Output: 300 x 5 / 1,000,000 = 0.0015 dollars.
- Total: 0.0035 dollars, or 350 dollars for 100,000 requests.

If the first token takes 0.5 seconds and the model writes 60 tokens per second, the full answer takes about 5.5 seconds. Halving the output saves 2.5 seconds; halving the input mostly saves money.

## Common mistakes

- Putting the date or the user's name at the top of a long prompt. A prompt cache needs an identical start, so put the changing parts last.
- Sending the whole chat history every time without a limit.
- Setting no spending limit. One loop with a bug can be costly.

## In practice

Prompt caches have rules that differ by provider and change over time. On Claude, for example, a cached prompt lasts 5 minutes by default, each use renews it, and prompts below a minimum length are not cached at all. Read the current documentation before you count on the savings.

# Exercise

Write `percentile(values, p)` using the nearest-rank method: sort the values and take the one at position `ceil(p / 100 * n)`, counting from 1. Do not change the input array.

```js starter
function percentile(values, p) {
}
```

```js solution
function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)];
}
```

```js checks
percentile([100, 9, 20], 50) // => 20
percentile([1, 1, 1, 1, 1, 1, 1, 1, 1, 50], 95) // => 50
percentile([1, 1, 1, 1, 1, 1, 1, 1, 1, 50], 50) // => 1
(() => { const v = [3, 1, 2]; percentile(v, 50); return v; })() // => [3,1,2]
```

# Learn more

- video | [Building LLM Applications for Production](https://www.youtube.com/watch?v=spamOhG7BOA) | Chip Huyen | A talk on the main challenges of running LLMs in production.
- read | [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) | Claude documentation | How one provider's cache works, with prices and limits.
