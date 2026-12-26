---
title: When to build an agent
minutes: 10
keywords: agent or workflow checklist decide cost autonomy multi-agent
---

An agent chooses its own steps. That freedom costs tokens and time, and makes errors harder to predict. Barry Zhang of Anthropic suggests four questions before you build one:

- **Is the task unclear enough?** If you can draw the whole decision tree, write it as a workflow.
- **Is it worth the cost?** Exploring uses many tokens, so the result must be worth them.
- **Can the model do the hard parts?** Test each critical skill first. If one is weak, make the task smaller.
- **Are errors cheap and easy to notice?** If not, give the agent read-only access or let a person approve its actions.

Writing code passes all four: the path is unclear, the result is valuable, models are good at it, and tests show whether it works.

If you do build one, start with three parts only: an **environment**, a set of **tools** and a **system prompt**. Optimise after it behaves well.

## Worked example

A support task may cost 10 cents. At 2 dollars per million input tokens, that buys 50,000 tokens. Each step sends the whole history again:

- The first call sends 4,000 tokens, and every step adds 1,500.
- Six steps send 4,000 + 5,500 + 7,000 + 8,500 + 10,000 + 11,500 = **46,500** tokens.
- A seventh step would send 13,000 more and break the budget.

So this agent gets six steps, before you count its output. If the most common questions need the same three steps each time, build a workflow for those and send only the rest to an agent. Prompt caching makes repeated history cheaper, but does not make it free.

## Look through the agent's eyes

When an agent does something strange, read exactly what it received: the prompt, the tool descriptions and the last result, and nothing else. Could **you** choose the right step from that? Often a fact is missing that seemed too obvious to write down.

## Common mistakes

- Starting with several agents. Get one working first, and split it only when you can measure the gain.
- Setting no limit on steps, time or money.
- Choosing an agent because the task is important. If the steps are known, important work is a reason for a workflow.

## What the research shows

Anthropic (2025) reported that its agents use about **4 times** as many tokens as a chat, and its multi-agent research system about **15 times** as many. That system paid off for broad research with many independent searches. It fitted tasks such as coding less well, because their parts depend on each other.

# Exercise

Write `stepsWithinBudget(budget, first, added)`. The first call sends `first` tokens, and each later call sends `added` more than the one before. Return how many calls fit in the token budget.

```js starter
function stepsWithinBudget(budget, first, added) {
  // Every call sends the whole history again
  return Math.floor(budget / first);
}
```

```js solution
function stepsWithinBudget(budget, first, added) {
  let steps = 0;
  let size = first;
  while (size <= budget) {
    budget -= size;
    size += added;
    steps++;
  }
  return steps;
}
```

```js checks
stepsWithinBudget(50000, 4000, 1500) // => 6
stepsWithinBudget(59500, 4000, 1500) // => 7
stepsWithinBudget(10000, 1000, 0) // => 10
stepsWithinBudget(3000, 4000, 1500) // => 0
```

# Learn more

- video | [How We Build Effective Agents](https://www.youtube.com/watch?v=D7_ipDqhtwk&t=177s) | Barry Zhang, Anthropic | From 2:57: the four questions. At 7:51: thinking like your agent.
- read | [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) | Anthropic | When several agents are worth the extra tokens, and when not.
