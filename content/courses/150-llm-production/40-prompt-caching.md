---
title: Prompt caching
minutes: 11
keywords: prompt caching cache hit rate prefix cached tokens cache breakpoint
---

A model keeps nothing between calls, so an agent sends its whole history again at **every step**. Most of that text was already processed a moment ago.

A **prompt cache** keeps the model's work on the start of a prompt: the keys and values from attention, not the answer. If the next request begins with exactly the same tokens, that part is read from the cache. It costs less, and the first word arrives sooner. The answer itself is still generated fresh.

The rule to remember is **exact prefix**. Each token's values depend on everything before it, so the first difference ends the match, and everything after it is processed again.

## Order your prompt

Put what never changes first and what changes most last:

1. Tool definitions
2. System instructions
3. Long documents
4. The conversation, where you only add to the end
5. The date, the user's name and other changing details

## Worked example

Prices differ by provider and model. Here, writing to the cache costs 1.25 times the normal input price and reading costs 0.1 times, which are common rates on Claude.

An agent starts with 10,000 tokens of tools and instructions. It takes 10 steps, and each step after the first adds 1,000 tokens. In total it sends **145,000** input tokens:

- **Without a cache**: 145,000 tokens at the full price.
- **With a cache**: it writes 19,000 tokens and reads 126,000. That costs as much as 19,000 x 1.25 + 126,000 x 0.1 = **36,350** normal tokens, or 75% less.
- **With the current time in the first line**: nothing ever matches, and every step writes everything again. That costs as much as 145,000 x 1.25 = **181,250** tokens, or 25% **more** than no cache.

One changing line decides between the best and the worst case.

## Check that it works

A cache miss gives no error. The answer looks the same, and only the bill changes. The response reports how many input tokens were read from the cache, so log that number and watch the **hit rate**: cached tokens divided by all input tokens.

## Common mistakes

- Adding or removing tools in the middle of a task. Tools come first, so everything after them is lost.
- Building the prompt in a random order, for example from an unsorted list. The same content in another order is a different prefix.
- Shortening old messages at every step. Each change breaks the match, so compact rarely and in one go.
- Forgetting that entries expire. The default on Claude is 5 minutes, and a pause for lunch means paying for the write again.
- Expecting short prompts to be cached. Providers set a minimum, often between 512 and 4,096 tokens.
- Sending 20 parallel requests at once with a cold cache. Send one, wait until its answer starts, and then send the rest.

## What the research shows

The security company ProjectDiscovery (2026) described how it moved changing text out of the start of its agent's prompts. Its hit rate went from **7% to 84%**, and its model costs fell by **59%**. This is one company's own report, so measure your own case.

# Exercise

Write `inputCost(previous, next)`. Both are lists of tokens, and `previous` is already in the cache. Tokens at the start of `next` that match `previous` one by one cost 10 each. From the first difference on, every token costs 125. Return the total for `next`.

```js starter
function inputCost(previous, next) {
  return next.length * 125;
}
```

```js solution
function inputCost(previous, next) {
  let same = 0;
  while (same < next.length && same < previous.length && next[same] === previous[same]) same++;
  return same * 10 + (next.length - same) * 125;
}
```

```js checks
inputCost(["tools", "rules", "hi"], ["tools", "rules", "hi", "hello"]) // => 155
inputCost(["9:00", "tools", "rules"], ["9:01", "tools", "rules"]) // => 375
inputCost(["tools", "rules", "9:00"], ["tools", "rules", "9:01"]) // => 145
inputCost(["a", "b", "c"], ["a", "b"]) // => 20
```

# Learn more

- video | [Prompt Caching Explained: Stop Overpaying for AI Agents](https://www.youtube.com/watch?v=SkM4k4SKvCM) | Hugging Face | What is cached and what breaks it. Practical advice starts at 9:19. Check prices and defaults in the documentation.
- read | [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) | Claude documentation | Prices, minimum lengths and a table of what breaks the cache.
- read | [Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) | OpenAI documentation | The same idea with a second provider's rules.
- read | [How We Cut LLM Costs by 59% With Prompt Caching](https://projectdiscovery.io/blog/how-we-cut-llm-cost-with-prompt-caching) | ProjectDiscovery, 2026 | A case study with code and measurements.
