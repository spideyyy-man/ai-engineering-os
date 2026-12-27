---
title: Prompt caching
minutes: 11
keywords: prompt caching cache hit rate prefix cached tokens cache breakpoint
---

A model keeps nothing between calls, so an agent sends its whole history again at **every step**. Most of that text was already processed a moment ago, and you pay for it again.

A **prompt cache** keeps the model's work on the start of a prompt: the keys and values from attention, not the answer. If the next request begins with exactly the same tokens, that part is read from the cache. It costs less, and the first word arrives sooner. The answer itself is still generated fresh.

The rule to remember is **exact prefix**. Each token's values depend on everything before it, so the first difference ends the match, and everything after it is processed again.

## Order your prompt

Put what never changes first and what changes most last:

1. Tool definitions
2. System instructions
3. Long documents
4. The conversation, where you only add to the end
5. The date, the user's name and other changing details

```check
Many users ask different questions about the same 50-page manual. Which order lets them share the cache?
- [x] The instructions, the manual, the question
- [ ] The question, the manual, the instructions
- [ ] The instructions, the question, the manual
- [ ] Any order, because the manual is the same text
> The match runs from the first token to the first difference. If the question comes before the manual, the match ends there, and the 50 pages are processed again for every user.
```

## Worked example

Prices differ by provider and model. Here, writing to the cache costs 1.25 times the normal input price and reading costs 0.1 times.

An agent starts with 10,000 tokens of tools and instructions. It takes 10 steps, and each step after the first adds 1,000 tokens. In total it sends 10,000 + 11,000 + … + 19,000 = **145,000** input tokens:

```python run
import numpy as np

def run(clock_first):
    """One row per step. 1: read from the cache, -1: written, 0: not sent."""
    grid, last = np.zeros((10, 20), int), []
    for step in range(10):
        prompt = ["tools and rules"] * 10 + [f"step {i}" for i in range(1, step + 1)]
        if clock_first:
            prompt[0] = f"It is 9:{step:02}"
        same = 0
        while same < len(last) and last[same] == prompt[same]:
            same += 1
        grid[step, :same], grid[step, same : len(prompt)] = 1, -1
        last = prompt
    return grid

for clock_first in (False, True):
    grid = run(clock_first)
    cost = (grid == -1).sum() * 1250 + (grid == 1).sum() * 100   # 1,000 tokens each
    print("clock in the first line:", clock_first, "costs", cost)
run(False), run(True)
```

Each cell is 1,000 tokens, and each row is one step. The costs are in tokens at the full price:

- **Without a cache**: 145,000.
- **With a cache**: it writes 19 cells once and reads 126. That costs as much as **36,350** normal tokens, or 75% less.
- **With the current time in the first line**: nothing ever matches, and every step writes everything again. That is **181,250**, or 25% **more** than no cache.

One changing line decides between the best and the worst case. Now move the clock: change `prompt[0]` to `prompt[5]`, then to `prompt[-1]`. The later it stands, the more is saved.

## Rules differ

These are the rules in December 2026. Check the documentation before you count on them.

| | Claude | OpenAI, GPT-5.6 |
|---|---|---|
| Writing | 1.25 times the input price, or 2 times for one hour | 1.25 times the input price |
| Reading | 0.025 to 0.1 times, depending on the model | 0.1 times |
| How long it lasts | 5 minutes, renewed by each use, or one hour | 30 minutes by default |
| Shortest prompt | 512 to 4,096 tokens, depending on the model | 1,024 tokens |

On Claude you have to ask for caching with a `cache_control` field. On OpenAI it is on by default.

## When it does not pay

A write costs more than normal input, so a prompt that is used once gets more expensive. One read already pays for it: 1.25 + 0.1 = 1.35, against 2 for sending it twice. If the next request with the same start comes after the entry has expired, you pay for the write again.

## Check that it works

A cache miss gives no error. The answer looks the same, and only the bill changes. The response reports how many tokens were read, so log the **hit rate**: cached tokens divided by all input tokens. On Claude, three separate numbers add up to the whole input:

```python
u = response.usage
total = u.input_tokens + u.cache_creation_input_tokens + u.cache_read_input_tokens
hit_rate = u.cache_read_input_tokens / total
```

```check
An agent has a hit rate of 85%. After a release it is 0%, and all answers are still right. What is the most likely cause?
- [ ] The model has become worse at reading long prompts
- [ ] The users now ask questions that nobody has asked before
- [ ] The answers are now too long to be cached
- [x] Something near the start of the prompt now changes each time
> New questions come at the end, so they do not affect the start. A drop to 0% means that even the beginning no longer matches. Compare two requests and look for the first difference: a date, a random ID or tools in another order.
```

## Common mistakes

- Adding or removing tools in the middle of a task. Tools come first, so everything after them is lost.
- Building the prompt in a random order, for example from an unsorted list. The same content in another order is a different prefix.
- Shortening old messages at every step. Each change breaks the match, so compact rarely and in one go.
- Sending 20 parallel requests at once with a cold cache. Send one, wait until its answer starts, and then send the rest.

## What the research shows

The security company ProjectDiscovery (2026) described how it moved changing text out of the start of its agent's prompts. Its hit rate went from **7% to 84%**, and its model costs fell by **59%**. This is one company's own report, so measure your own case.

# Objectives

- order a prompt so that most of it can be read from a cache
- compute what a run costs with a cache, without one and with a broken one
- find the cause of a low hit rate

# Exercise

Write `input_cost(cached, prompt)`. Both are lists of tokens, and `cached` is the prompt of the last request, already in the cache. Tokens at the start of `prompt` that match `cached` one by one cost 10 each. From the first difference on, every token of `prompt` costs 125, even if it appears in `cached`. Return the total for `prompt`.

```python starter
def input_cost(cached, prompt):
    return len(prompt) * 125
```

```python solution
def input_cost(cached, prompt):
    same = 0
    for old, new in zip(cached, prompt):
        if old != new:
            break
        same += 1
    return same * 10 + (len(prompt) - same) * 125
```

```python checks
input_cost(["tools", "rules", "hi"], ["tools", "rules", "hi", "hello"])  # => 155
input_cost(["9:00", "tools", "rules"], ["9:01", "tools", "rules"])  # => 375
input_cost(["tools", "rules", "9:00"], ["tools", "rules", "9:01"])  # => 145
input_cost(["a", "b", "c"], ["a", "b"])  # => 20
input_cost([], ["a", "b"])  # => 250
```

# Hints

- Count how many tokens at the start are the same in both lists. Stop at the first difference.
- `zip(cached, prompt)` walks through both lists together and ends with the shorter one, so you cannot run past the end. Use `break` when two tokens differ.
- Tokens after the first difference are never cheap, even if they match again later. So counting all equal pairs is wrong. The total is `same * 10` plus the rest times 125.

# Learn more

- video | [Prompt Caching Explained: Stop Overpaying for AI Agents](https://www.youtube.com/watch?v=SkM4k4SKvCM) | Hugging Face | What is cached and what breaks it. Practical advice starts at 9:19. Check prices and defaults in the documentation.
- read | [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) | Claude documentation | Prices, minimum lengths and a table of what breaks the cache.
- read | [Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) | OpenAI documentation | The same idea with a second provider's rules.
- read | [How We Cut LLM Costs by 59% With Prompt Caching](https://projectdiscovery.io/blog/how-we-cut-llm-cost-with-prompt-caching) | ProjectDiscovery, 2026 | A case study with code and measurements.
