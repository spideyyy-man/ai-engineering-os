---
title: The agent loop
minutes: 9
---

One tool call answers "Where is my order?". But "Find out why this test fails and fix it" needs a search, then a file, then a change, then a test run, and nobody can say in advance how many steps it takes.

An **agent** is a model that calls tools in a loop until the task is done:

```python
for step in range(MAX_STEPS):
    reply = model(messages, tools)
    if not reply.tool_calls:
        return reply.text
    messages += [reply, *run_tools(reply.tool_calls)]
raise StepLimitReached
```

This is the whole idea. The model sees what happened so far, chooses the next action, and your code carries it out. When the model answers without asking for a tool, the loop ends.

The step limit matters: without one, a confused agent can loop and spend money. Set a limit on time and on cost as well.

## Worked example

The user asks "Is order 104512 late?":

- Step 1: the model calls `get_order`. The result says it was promised for 10 May.
- Step 2: the model calls `get_date`. The result says 12 May.
- Step 3: the model calls no tool and answers: "Yes, by two days."

Three model calls answered one question, and each call sent all the earlier messages again. Say the instructions and the question take 1,000 tokens, and each step adds 200:

| Call | Input tokens |
|---|---|
| 1 | 1,000 |
| 2 | 1,200 |
| 3 | 1,400 |
| Total | 3,600 |

```check
In the same setup, the task needs 6 calls instead of 3. How many input tokens are sent in total?
- [ ] 7,200, twice as many
- [x] 9,000, more than twice as many
- [ ] 2,000, the size of the last call
- [ ] 6,000, because the instructions are sent once per call
> 1,000 + 1,200 + 1,400 + 1,600 + 1,800 + 2,000 = 9,000. Doubling the steps more than doubles the cost, because the later calls are also the longest. The answer 6,000 forgets that the history grows.
```

That is why long agent runs become slow and expensive. Later courses show how to shorten the history and how to cache it.

## Agent or workflow?

If the steps are always the same, write a **workflow** instead: ordinary code that calls the model at fixed points.

| | Workflow | Agent |
|---|---|---|
| Who picks the next step | Your code | The model |
| Cost and time | Easy to predict | Vary from run to run |
| Testing | One step at a time | Whole runs, several times |
| Good for | Known steps | Tasks where each step depends on what you find |

You can mix them. A workflow can have one step that is a small agent.

## How a loop should end

A run can stop in more ways than "done":

- **Finished**: the model answered without a tool call. That does not prove the answer is right, so check it when you can, for example by running the tests.
- **Out of budget**: a limit on steps, time or money was reached. Say so, and save what was done.
- **Stuck**: the same call failed again and again. Stop, or ask a person.
- **Waiting**: the next action needs approval.

```check
An agent calls `search("refund")`, gets no result, and repeats the same call until the step limit. Which change attacks the cause?
- [ ] Double the step limit, so it has more chances
- [ ] Remove the search tool, so that it cannot loop
- [x] Say "No result, try another word" in the result
- [ ] End the run as soon as one search finds nothing
> The agent decides from what it can read, and an empty list gives it no reason to try something else. A higher limit only makes the same loop cost more. Stopping at once also throws away runs that a second search would have solved.
```

## Common mistakes

- Retrying the same failing call. Return a clear error, and stop after a few repeats.
- Letting the history grow for ever. Summarise or drop old tool results.
- Testing only the final answer. Check the steps too: the right answer after nine useless calls is still a problem.

## What the research shows

Yao et al. (2022) let a model alternate between a reasoning step and an action, and called it **ReAct**. Reasoning helps it plan and recover from errors, and actions bring in facts from outside. Anthropic's guide adds a warning: start with the simplest thing that works, because agents trade speed and cost for flexibility.

# Objectives

- write the loop that turns a model with tools into an agent
- compute how many input tokens a run sends as its history grows
- choose between a workflow and an agent for a given task
- name the ways a run can end, and handle each one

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

# Hints

- Use a `for` loop that runs at most `maxSteps` times, and call the model once in each round.
- After each model call there are two cases. No `tool` means you can return `reply.text` at once.
- Otherwise look up the function with `tools[reply.tool]`, call it with `reply.input`, and push what it returns. The line after the loop is reached only when no text came.

# Learn more

- video | [Tips for building AI agents](https://www.youtube.com/watch?v=LP5OCa20Zpg&t=26s) | Anthropic | From 0:26: agents, workflows and the difference.
- read | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | Anthropic | Common workflow patterns, and when an agent is worth it.
- read | [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) | Yao et al., 2022 | The paper on mixing reasoning steps with actions.
