---
title: When to build an agent
minutes: 10
keywords: agent or workflow checklist decide cost autonomy multi-agent
---

Teams often build an agent because the task feels important, and then find that a simple script would have been cheaper, faster and easier to trust.

An agent chooses its own steps. That freedom costs tokens and time, and makes errors harder to predict. Barry Zhang of Anthropic suggests four questions before you build one:

- **Is the task unclear enough?** If you can draw the whole decision tree, write it as a workflow.
- **Is it worth the cost?** Exploring uses many tokens, so the result must be worth them.
- **Can the model do the hard parts?** Test each critical skill first. If one is weak, make the task smaller.
- **Are errors cheap and easy to notice?** If not, give the agent read-only access or let a person approve its actions.

Here are four tasks with these questions:

| Task | Path unclear? | Errors easy to notice? | Build |
|---|---|---|---|
| Fix a bug, with tests | yes | yes | An agent |
| Turn invoices into JSON | no | yes | One model call per invoice |
| Answer a question with company documents | mostly no | partly | A workflow: search, then answer |
| Move money between accounts | no | too late | A workflow with approval |

Writing code passes all four questions: the path is unclear, the result is valuable, models are good at it, and tests show whether it works.

```check
A legal team wants every new contract checked for the same 12 clauses. The work is very valuable. What should you build first?
- [ ] An agent, because the task is valuable
- [ ] An agent for each clause, with one that leads them
- [x] A workflow that checks the 12 clauses one by one
- [ ] An agent with a very strict system prompt
> The steps are known: 12 checks, the same each time. Value alone does not call for an agent. It is one of four questions, and the first one already gives the answer.
```

## Start small

If you do build one, start with three parts only: an **environment**, a set of **tools** and a **system prompt**. The environment is what the agent acts on, such as a code folder or a browser. Optimise after it behaves well.

## Worked example

A support task may cost 10 cents. At 2 dollars per million input tokens, that buys 50,000 tokens. Each step sends the whole history again:

- The first call sends 4,000 tokens, and every step adds 1,500.
- Six steps send 4,000 + 5,500 + 7,000 + 8,500 + 10,000 + 11,500 = **46,500** tokens.
- A seventh step would send 13,000 more and break the budget.

```python run
import numpy as np

first, added, budget = 4000, 1500, 50_000

per_call = first + added * np.arange(10)
so_far = per_call.cumsum()
print("fits in the budget:", (so_far <= budget).sum(), "steps")
np.array([per_call, so_far]) // 1000   # in thousands of tokens
```

The top row grows in even steps. The bottom row, which is the bill, runs away from it. Double the budget to 100,000: you get only 3 more steps.

So this agent gets six steps, before you count its output. If the most common questions need the same three steps each time, build a workflow for those and send only the rest to an agent. Prompt caching makes repeated history cheaper, but does not make it free.

```check
You want this agent to get further on the same 50,000 tokens. Which change helps most?
- [ ] Cut the first call from 4,000 to 3,000 tokens
- [x] Cut what each step adds from 1,500 to 500 tokens
- [ ] Raise the step limit from 6 to 12
- [ ] Remove the budget check, so that it is never stopped
> With 500 added per step, eight steps send 46,000 tokens. With a first call of 3,000, six steps send 40,500 and a seventh does not fit. What each step adds is paid again in every later call, so trimming tool results usually wins.
```

## Look through the agent's eyes

When an agent does something strange, read exactly what it received: the prompt, the tool descriptions and the last result, and nothing else. Could **you** choose the right step from that? Often a fact is missing that seemed too obvious to write down.

## Common mistakes

- Starting with several agents. Get one working first, and split it only when you can measure the gain.
- Setting no limit on steps, time or money.
- Choosing an agent because the task is important. If the steps are known, important work is a reason for a workflow.

## What the research shows

Anthropic (2025) reported that its agents use about **4 times** as many tokens as a chat, and its multi-agent research system about **15 times** as many. That system paid off for broad research with many independent searches. It fitted tasks such as coding less well, because their parts depend on each other.

# Objectives

- apply four questions to a task and choose between one model call, a workflow and an agent
- compute how many steps fit in a token budget
- find the missing fact behind a strange action by reading only what the agent received

# Exercise

Write `steps_within_budget(budget, first, added)`. The first call sends `first` tokens, and each later call sends `added` more than the one before. Return how many whole calls fit in the token budget. A call that uses the budget exactly still fits. All three are whole numbers, `first` is at least 1 and `added` is at least 0.

```python starter
def steps_within_budget(budget, first, added):
    # Every call sends the whole history again
    return budget // first
```

```python solution
def steps_within_budget(budget, first, added):
    steps, size = 0, first
    while size <= budget:
        budget -= size
        size += added
        steps += 1
    return steps
```

```python checks
steps_within_budget(50_000, 4_000, 1_500)  # => 6
steps_within_budget(59_500, 4_000, 1_500)  # => 7
steps_within_budget(50_000, 4_000, 500)  # => 8
steps_within_budget(10_000, 1_000, 0)  # => 10
steps_within_budget(3_000, 4_000, 1_500)  # => 0
```

# Hints

- The cost of a call grows each time, so one division cannot give the answer. Go through the calls one by one.
- Keep two numbers: what is left of the budget, and the size of the next call.
- While the next call still fits, subtract it, make the next call bigger by `added`, and count one more step.

# Learn more

- video | [How We Build Effective Agents](https://www.youtube.com/watch?v=D7_ipDqhtwk&t=177s) | Barry Zhang, Anthropic | From 2:57: the four questions. At 7:51: thinking like your agent.
- read | [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) | Anthropic | When several agents are worth the extra tokens, and when not.
