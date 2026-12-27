---
title: Several agents together
minutes: 10
keywords: multi-agent orchestrator worker subagent sub-agent delegation handover handoff parallel agents swarm team cost
---

One agent that reads fifty documents fills its context with details and loses track of the goal. Splitting the work can help, but it adds cost and new ways to fail.

In a **multi-agent system**, several agents work on one job, each with its own context. The most common form has an **orchestrator**, which splits the job, and **workers**, which each do one part and report back. The orchestrator then checks and combines the results.

## When it helps

- **Independent parts.** Researching five companies can happen at the same time.
- **Lots of reading, little to report.** A worker reads 50 pages and returns ten lines, so the main context stays clean.
- **A fresh view.** A reviewer that did not write the code can notice what the writer missed.

Use **one agent** when each step depends on the last, when the parts must fit together closely, or when the task is small. Start there, and split only if a test shows a gain.

## What to hand over

A worker knows only what you send it. Include:

- the **goal**, and what it is for
- the **limits**: what to leave out, and who does the rest
- **decisions already made**, such as names and formats
- the **result** you expect, and its form
- when to **stop**

Ask workers to report sources and what they could not find. A complete order can be short:

```text
Goal: find the yearly price of Supplier B for 20 users.
We use it to choose between 5 suppliers. Others cover A, C, D and E.
Use only the supplier's own website. Prices in euros, without tax.
Return: price, plan name, link, date you looked.
If the price is not public, say so. Stop after 10 pages.
```

```check
A worker answers "Supplier B is the cheapest". You asked it to "look into Supplier B". What was the main gap in the order?
- [x] It did not say what to return, or that others cover the rest
- [ ] It did not say that the answer must be correct
- [ ] It did not name a larger model for the worker
- [ ] It did not include the full history of the main agent
> The worker compared suppliers it had not studied and gave no price or source. A clear scope and result form prevent both. The full history would fill the worker's context, which is what you wanted to avoid.
```

Reading in parallel is fairly safe. Writing in parallel is not: two workers can make choices that do not fit together. Let one agent do the writing, or give each worker its own files.

## Worked example

You compare 5 suppliers. The numbers are invented, at 3 dollars per million tokens.

**One agent** needs 2 minutes and 12,000 tokens for each supplier:

**A team** has an orchestrator that plans (6,000 tokens, 1 minute) and combines (14,000 tokens, 1 minute). Each worker uses 30,000 tokens, because it must first learn the task. The slowest takes 2.5 minutes.

```python run
price = 3 / 1_000_000     # dollars per token
suppliers = 5

one_tokens, one_minutes = suppliers * 12_000, suppliers * 2
team_tokens = 6_000 + suppliers * 30_000 + 14_000
team_minutes = 1 + 2.5 + 1      # the workers run at the same time

print(f"one agent: {one_minutes:4.1f} minutes, {one_tokens * price:.2f} dollars")
print(f"team:      {team_minutes:4.1f} minutes, {team_tokens * price:.2f} dollars")
print(f"all workers right, at 95% each: {0.95 ** suppliers:.0%}")
```

The team is more than twice as fast and costs almost three times as much. All five workers are right in only 77% of runs, so the orchestrator must check. Set `suppliers` to 2: is the team still worth it?

```check
You now compare 10 suppliers with 10 workers. The orchestrator's work and the time of the slowest worker stay the same. What happens to the team's time and tokens?
- [ ] Both double
- [ ] The time doubles and the tokens stay the same
- [x] The time stays the same and the tokens almost double
- [ ] Both stay the same
> Workers run at the same time, so the slowest one sets the time: still 4.5 minutes. The tokens rise from 170,000 to 320,000. One agent alone would now need 20 minutes and 120,000 tokens.
```

## Common mistakes

- Copying a company, with a planner, a coder and a tester. Every handover loses information.
- Giving vague orders. Workers then repeat each other's work or leave gaps.
- Trusting "done" from a worker without looking at the result.

## What the research shows

**Sources disagree, but less than it seems.** Anthropic (2025) reported that a lead agent with workers beat a single agent by **90.2%** on its own research test. One day earlier, Cognition had published "Don't Build Multi-Agents", because parallel workers make conflicting decisions. In 2026 Cognition described team designs that do work: several agents add ideas or reviews, but only **one writes**. Anthropic (2026) also advises starting with one agent, since teams typically used **3 to 10 times** as many tokens for equivalent tasks. Both companies sell agents.

**Teams fail in their own ways.** Cemri et al. (2025) studied more than 1,600 runs from 7 multi-agent frameworks. They found 14 kinds of failure in three groups: poor system design, agents misunderstanding each other, and weak checking.

# Objectives

- decide whether a job suits one agent or several
- write an order that a worker can follow without asking
- estimate the time and the token cost of a team

# Exercise

Write `conflicts(tasks)`. Before workers start in parallel, find the files that more than one of them wants to write. Each task is a dictionary with a `worker` name and a list `writes`. Worker names are unique, and no list names a file twice. Return the file names once each, in alphabetical order.

```python starter
def conflicts(tasks):
    # Count how many workers write each file
    return [file for task in tasks for file in task["writes"]]
```

```python solution
from collections import Counter

def conflicts(tasks):
    writers = Counter(file for task in tasks for file in task["writes"])
    return sorted(file for file, count in writers.items() if count > 1)
```

```python checks
conflicts([{"worker": "a", "writes": ["menu.py"]}, {"worker": "b", "writes": ["cart.py"]}])  # => []
conflicts([{"worker": "a", "writes": ["style.css", "cart.py"]}, {"worker": "b", "writes": ["cart.py", "style.css"]}])  # => ["cart.py", "style.css"]
conflicts([{"worker": "a", "writes": ["notes.md"]}, {"worker": "b", "writes": ["notes.md"]}, {"worker": "c", "writes": ["notes.md"]}])  # => ["notes.md"]
conflicts([{"worker": "a", "writes": []}, {"worker": "b", "writes": []}])  # => []
```

# Hints

- Read all tasks before you decide. A file is a conflict only when you have seen it twice.
- `collections.Counter` counts the file names for you, if you give it all of them in one go.
- Keep the names whose count is above 1. `sorted` puts them in order and returns a list.

# Learn more

- video | [AI agent topologies: The science & engineering of AI agent swarms](https://www.youtube.com/watch?v=hsEXSfCd5_w&t=227s) | Boris Cherny and Katelyn Lesse, Lex Clips | From 3:47: why more agents are not always better. At 5:45: where the gains come from. Both guests work at Anthropic.
- read | [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) | Anthropic, 2025 | The case for a team, with advice on giving workers clear tasks.
- read | [Don't Build Multi-Agents](https://cognition.com/blog/dont-build-multi-agents) | Walden Yan, Cognition, 2025 | The case against, with a clear example of two workers that do not agree.
- read | [Multi-Agents: What's Actually Working](https://cognition.com/blog/multi-agents-working) | Walden Yan, Cognition, 2026 | What changed ten months later, and why only one agent should write.
- read | [Building multi-agent systems: When and how to use them](https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them) | Anthropic, 2026 | Three situations where a team helps, and how to divide the work.
- read | [Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/abs/2503.13657) | Cemri et al., 2025 | The 14 kinds of failure, with examples.
