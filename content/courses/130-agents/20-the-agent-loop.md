---
title: The agent loop
minutes: 10
---

An **agent** is a model that calls tools in a loop until the task is done:

```python
for step in range(MAX_STEPS):
    reply = model(messages, tools)
    if not reply.tool_calls:
        return reply.text
    messages += [reply, *run_tools(reply.tool_calls)]
raise StepLimitReached
```

The step limit matters: without one, a confused agent can loop and spend money. If the steps are always the same, write a normal **workflow** instead. It is cheaper, faster and easier to test.

## Worked example

The user asks "Is order 104512 late?":

- Step 1: the model calls `get_order`. The result says it was promised for 10 May.
- Step 2: the model calls `get_date`. The result says 12 May.
- Step 3: the model calls no tool and answers: "Yes, by two days."

Three model calls answered one question, and each call sent all the earlier messages again. That is why long agent runs become slow and expensive.

## Common mistakes

- Retrying the same failing call. Return a clear error, and stop after a few repeats.
- Letting the history grow for ever. Summarise or drop old tool results.
- Testing only the final answer. Check the steps too: the right answer after nine useless calls is still a problem.

## What the research shows

Yao et al. (2022) let a model alternate between a reasoning step and an action, and called it **ReAct**. Reasoning helps it plan and recover from errors, and actions bring in facts from outside. Anthropic's guide adds a warning: start with the simplest thing that works, because agents trade speed and cost for flexibility.

# Exercise

Write `runAgent(model, tools, maxSteps)`. Call `model(history)`, where `history` holds the tool results so far. If the reply has a `tool`, run `tools[reply.tool](reply.input)`, add the result to `history` and repeat. If it has `text`, return the text. After `maxSteps` model calls without text, return `"step limit"`.

```js starter
function runAgent(model, tools, maxSteps) {
  const history = [];
}
```

```js solution
function runAgent(model, tools, maxSteps) {
  const history = [];
  for (let step = 0; step < maxSteps; step++) {
    const reply = model(history);
    if (!reply.tool) return reply.text;
    history.push(tools[reply.tool](reply.input));
  }
  return "step limit";
}
```

```js checks
runAgent(() => ({ text: "hi" }), {}, 3) // => "hi"
runAgent((h) => (h.length ? { text: "It is " + h[0] } : { tool: "double", input: 4 }), { double: (x) => 2 * x }, 3) // => "It is 8"
runAgent(() => ({ tool: "wait" }), { wait: () => 0 }, 5) // => "step limit"
(() => { let calls = 0; runAgent(() => { calls++; return { tool: "wait" }; }, { wait: () => 0 }, 5); return calls; })() // => 5
```

# Learn more

- video | [Tips for building AI agents](https://www.youtube.com/watch?v=LP5OCa20Zpg&t=26s) | Anthropic | From 0:26: agents, workflows and the difference.
- read | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | Anthropic | Common workflow patterns, and when an agent is worth it.
- read | [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) | Yao et al., 2022 | The paper on mixing reasoning steps with actions.
