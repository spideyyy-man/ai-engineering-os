---
title: Managing the context window
minutes: 10
keywords: context engineering compaction long context tokens
---

The **context** is everything the model sees in one call: instructions, tool descriptions, earlier messages, documents and tool results. It has a size limit, and every token in it costs money and time.

**Context engineering** means choosing the smallest set of tokens that lets the model do the job well. Three techniques help when a task gets long:

- **Compaction**: summarise the history and continue from the summary. Keep decisions and open problems; drop old tool output.
- **Notes**: let the agent write down progress outside the context, and read it again when needed.
- **Sub-agents**: give a side task to a separate agent with a clean context, and take back only a short result.

## Worked example

A model has a window of 100,000 tokens:

- Instructions take 2,000 and tool descriptions 6,000.
- You keep 4,000 free for the answer.
- That leaves 88,000 for history and documents.
- If every agent step adds 1,500 tokens, the window is full after **58 steps**.

Shorten tool results to 500 tokens and the same window lasts 176 steps. Trimming results is often the cheapest improvement.

## Common mistakes

- Filling the window because it is there. More text can make answers worse, not only slower.
- Cutting the oldest messages without looking. The first message often holds the task itself.
- Loading 50 tools "in case". Each description uses space in every call and gives the model one more way to choose wrongly.

## What the research shows

Chroma (2025) tested **18 models** on simple tasks and changed only the length of the input. Results got worse as the input grew, and not always gradually. The RULER benchmark (2024) looked at models that claimed windows of 32,000 tokens or more: only about half still did well at 32,000. So test at the length you will really use.

# Exercise

Write `trimHistory(messages, limit)`. Each message has a number of `tokens`. Always keep the first message, because it holds the task. Then keep the newest messages that fit, and stop at the first one that does not. Return them in their original order.

```js starter
function trimHistory(messages, limit) {
  const [task, ...rest] = messages;
  // Walk backwards from the newest message
}
```

```js solution
function trimHistory(messages, limit) {
  const [task, ...rest] = messages;
  let left = limit - task.tokens;
  let start = rest.length;
  while (start > 0 && rest[start - 1].tokens <= left) {
    start -= 1;
    left -= rest[start].tokens;
  }
  return [task, ...rest.slice(start)];
}
```

```js checks
trimHistory([{ id: 1, tokens: 10 }, { id: 2, tokens: 50 }, { id: 3, tokens: 20 }, { id: 4, tokens: 5 }], 40).map((m) => m.id) // => [1,3,4]
trimHistory([{ id: 1, tokens: 10 }, { id: 2, tokens: 5 }], 100).map((m) => m.id) // => [1,2]
trimHistory([{ id: 1, tokens: 10 }, { id: 2, tokens: 1 }, { id: 3, tokens: 99 }], 50).map((m) => m.id) // => [1]
trimHistory([{ id: 1, tokens: 10 }], 10).map((m) => m.id) // => [1]
```

# Learn more

- video | [Build Hour: Agent Memory Patterns](https://www.youtube.com/watch?v=WsGVXiWzTpI&t=1213s) | OpenAI | From 20:13: context engineering techniques, with a demo.
- read | [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) | Anthropic | Compaction, notes and sub-agents in detail.
- read | [Context Rot](https://research.trychroma.com/context-rot) | Chroma | The tests on 18 models.
- read | [RULER: What's the Real Context Size of Your Long-Context Language Models?](https://arxiv.org/abs/2404.06654) | Hsieh et al., 2024 | A harder test than finding one sentence.
