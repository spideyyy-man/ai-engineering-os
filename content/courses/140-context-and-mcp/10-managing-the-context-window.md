---
title: Managing the context window
minutes: 10
keywords: context engineering compaction long context tokens
---

An agent works well for twenty steps, then forgets what you asked for, repeats a search it has already done, or stops with an error because the input is too long. The model has not changed. What it had to read has.

The **context** is everything the model sees in one call: instructions, tool descriptions, earlier messages, documents and tool results. It has a size limit, the **context window**, and every token in it costs money and time.

**Context engineering** means choosing the smallest set of tokens that lets the model do the job well.

## Worked example

Windows differ between models. In 2026, several large models accept a million tokens, and many others far fewer. Take a small one of 100,000 tokens, which is easy to calculate with:

- Instructions take 2,000 and tool descriptions 6,000.
- You keep 4,000 free for the answer.
- That leaves 88,000 for history and documents.
- If every agent step adds 1,500 tokens, there is room for **58 steps**.

Shorten tool results so that a step adds only 500 tokens, and the same window lasts 176 steps. Trimming results is often the cheapest improvement. You can also delete old results. This run keeps only the newest ones and replaces the rest with a short note:

```python run
import numpy as np

window = 100_000 - 4_000       # room for the answer
fixed = 2_000 + 6_000          # instructions and tools
result, note, keep = 1_500, 20, 1000   # keep: how many results stay

def size(step):
    kept = min(step, keep)
    return fixed + kept * result + (step - kept) * note

sizes = np.array([size(step) for step in range(0, 200, 10)])
print("fits up to step", max(s for s in range(5000) if size(s) <= window))
(sizes / window * 100).round()   # % full, every 10 steps
```

Above 100, the call fails. Set `keep` to 20 and the window lasts for thousands of steps. What the agent read more than 20 steps ago is gone, though, so it has to look again if it needs it.

```check
You could remove half of the tool descriptions (3,000 tokens) or cut what each step adds from 1,500 to 1,000 tokens. Which gives more steps?
- [ ] The tool descriptions, because they are sent in every call
- [x] The smaller steps: 88 steps instead of 60
- [ ] Both give the same number of steps
- [ ] Neither, because only a larger window gives more steps
> Fewer descriptions leave 91,000 tokens, and 91,000 / 1,500 is 60 steps. Smaller steps give 88,000 / 1,000 = 88. Fixed text is counted once in the window, but what a step adds is counted for every step.
```

## Why not just use a bigger window?

A larger window removes the error message. It does not make the model read better. Two problems remain:

- **Quality drops.** Models often use a long input less reliably than a short one, and similar but irrelevant text makes it worse. Some people call this **context rot**.
- **Cost grows.** The whole context is sent and paid for in every call.

## Three techniques for long tasks

| Technique | What it does | Good for | What you can lose |
|---|---|---|---|
| **Compaction** | Summarise the history and continue from the summary | One long conversation or task | Details the summary left out |
| **Notes** | The agent writes progress to a file and reads it again when needed | Work with clear stages, or over several days | Anything it forgot to write down |
| **Sub-agents** | A separate agent with a clean context does a side task and returns a short result | Searching or reading a lot to find a little | How it reached the result |

A good summary keeps the task, the decisions and their reasons, the open problems and the names of the files in use. It drops old tool output, which can be fetched again.

There is also a simpler first step: remove old tool results and leave a short note in their place, such as "[result removed, call the tool again if needed]". Some provider APIs can do this, or compact the history, for you.

```check
A coding agent compacts its history. Which sentence is most dangerous to leave out of the summary?
- [ ] "The file list of the project had 212 entries."
- [ ] "The tests ran for 41 seconds."
- [x] "The user said: do not change the public API."
- [ ] "The first search for the bug found nothing."
> The agent can list the files or run the tests again. It cannot find out about a rule that the user stated once, so it may break it. Summaries should keep instructions and decisions first.
```

## When you cut messages yourself

- **Keep the task.** The first message often holds it.
- **Keep pairs together.** A tool call and its result belong together. Many APIs reject a history that has one without the other.
- **Cut rarely, and a lot at once.** A small change at every step keeps breaking the prompt cache, which makes repeated text cheaper.

## Common mistakes

- Filling the window because it is there. More text can make answers worse, not only slower.
- Cutting the oldest messages without looking.
- Loading 50 tools "in case". Each description uses space in every call and gives the model one more way to choose wrongly.

## What the research shows

Chroma (2025) tested **18 models** on simple tasks and changed only the length of the input. Results became less reliable as the input grew, and not always gradually. The RULER benchmark (2024) looked at 17 models that claimed windows of 32,000 tokens or more: only about half still did well at 32,000. Newer models do better, but the lesson stays: test at the length you will really use.

# Objectives

- compute how many agent steps fit in a context window
- choose between trimming, compaction, notes and sub-agents for a long task
- say what a summary of a long run must keep, and what it can drop

# Exercise

Write `trim_history(messages, limit)`. Each message is a dict with an `id` and a number of `tokens`. Always keep the first message, because it holds the task, and count its tokens. Then keep the newest messages that still fit in `limit`. Stop at the first one that does not fit, even if an older one would. Return the kept messages in their original order. There is always at least one message.

```python starter
def trim_history(messages, limit):
    task, *rest = messages
    left = limit - task["tokens"]
    # Walk backwards from the newest message
    ...
```

```python solution
def trim_history(messages, limit):
    task, *rest = messages
    left = limit - task["tokens"]
    kept = []
    for message in reversed(rest):
        if message["tokens"] > left:
            break
        left -= message["tokens"]
        kept.append(message)
    return [task, *reversed(kept)]
```

```python checks
[m["id"] for m in trim_history([{"id": 1, "tokens": 10}, {"id": 2, "tokens": 50}, {"id": 3, "tokens": 20}, {"id": 4, "tokens": 5}], 40)]  # => [1, 3, 4]
[m["id"] for m in trim_history([{"id": 1, "tokens": 10}, {"id": 2, "tokens": 5}], 15)]  # => [1, 2]
[m["id"] for m in trim_history([{"id": 1, "tokens": 10}, {"id": 2, "tokens": 1}, {"id": 3, "tokens": 99}], 50)]  # => [1]
[m["id"] for m in trim_history([{"id": 1, "tokens": 10}], 10)]  # => [1]
```

# Hints

- Take the task message out first and subtract its tokens from the limit. The rest is about the other messages.
- Loop over `reversed(rest)`. Keep a message while it fits in what is left, and `break` at the first one that does not.
- You collect the messages from newest to oldest, so turn them round at the end. If you count them and slice with `rest[-count:]` instead, beware of 0: `rest[-0:]` is the whole list.

# Learn more

- video | [Build Hour: Agent Memory Patterns](https://www.youtube.com/watch?v=WsGVXiWzTpI&t=1213s) | OpenAI | From 20:13: context engineering techniques, with a demo.
- read | [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) | Anthropic | Compaction, notes and sub-agents in detail.
- read | [Context Rot](https://research.trychroma.com/context-rot) | Chroma | The tests on 18 models.
- read | [RULER: What's the Real Context Size of Your Long-Context Language Models?](https://arxiv.org/abs/2404.06654) | Hsieh et al., 2024 | A harder test than finding one sentence.
