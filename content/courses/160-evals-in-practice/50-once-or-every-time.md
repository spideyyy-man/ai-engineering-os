---
title: Once or every time
minutes: 10
keywords: pass@k pass^k reliability consistency repeated trials non-deterministic agent
---

You test an agent, it passes, and you release it. The next morning it fails on the same task. Nothing has changed. You had simply seen one of its good runs.

Run the same agent on the same task twice and you may get a pass and a fail. One run per task therefore tells you little. Run each task several times, and decide which question you are asking:

- **pass@k** ("pass at k"): does **at least one** of k tries succeed? This fits when you can check the results and keep the best one, such as code with tests.
- **pass^k** ("pass to the power of k"): do **all** k tries succeed? This fits when each try is a real customer.

If every try succeeds with probability p, independently of the others, at least one succeeds with chance `1 - (1 - p) ** k`, and all succeed with chance `p ** k`.

## Worked example

An agent succeeds 75% of the time:

```python run
p = 0.75

for k in (1, 2, 3, 5, 8):
    at_least_one = 1 - (1 - p) ** k
    all_of_them = p ** k
    print(f"{k}: at least one {at_least_one:7.2%}, all {all_of_them:7.2%}")
```

It is the same agent, and all these numbers are true. With more tries, the first goes up and the second goes down. Set `p` to 0.99, which sounds perfect: over 8 tries, about 1 customer in 13 meets a failure. Always say which number you report, and for how many tries.

```check
A vendor says: "Our agent solves 95% of tasks." In small print: "best of 5 tries". You will use it for live phone calls. What do you ask for?
- [ ] The result with the best of 10 tries
- [x] The result of a single try, and how often it varies
- [ ] Nothing, because 95% is high enough for phone calls
- [ ] The name of the model inside the agent
> A caller gets one try. "Best of 5" would reach 95% even if a single try worked only about 45% of the time, because 1 - 0.55 to the power of 5 is 0.95.
```

## The average hides the pattern

Two agents both pass 50% of all runs. Each row is a task, each column a try, and a filled cell a pass:

```python run
import numpy as np

rng = np.random.default_rng(1)
tasks, tries = 12, 3

a = np.repeat(np.arange(tasks)[:, None] < tasks / 2, tries, axis=1)
b = rng.random((tasks, tries)) < 0.5

for name, runs in (("A", a), ("B", b)):
    print(f"{name} average {runs.mean():.0%}, any {runs.any(axis=1).mean():.0%},"
          f" all {runs.all(axis=1).mean():.0%}")
a, b
```

- Agent A always solves half of the tasks and never solves the others. Its pass^3 is **50%**, and you know which tasks to work on.
- Agent B has an even chance on every task. No task is safe. Set `tasks` to 2000: its pass^3 comes close to 0.5 x 0.5 x 0.5 = **12.5%**.

So look at the results per task, and not only at the total. This also warns you about the formula. It holds for one task with one p. If you put the average of many different tasks into it, you get the wrong answer: for agent A it would say 12.5%.

```check
Which of the two agents gains more from "run it three times and keep a result that passes the tests"?
- [ ] Agent A, because it is more reliable
- [ ] Both, because they have the same average
- [x] Agent B, because its failures are chance
- [ ] Neither, because the average stays at 50%
> For B, 1 - 0.5 x 0.5 x 0.5 = 87.5%, so it would solve about 88% of the tasks. For A, more tries change nothing: it still fails the same half. Retries help against chance, not against a missing skill.
```

## Did my change help?

Run the old and the new version on the same tasks, several times each, and compare. Look at cost and time as well as success. A gain on one run of each may be luck.

How many runs? Start with about three per task, and add more where the results vary. If your budget is limited, more **tasks** usually teach you more than more runs of the same few.

Then keep two sets. Tasks the agent still finds hard show **progress**. Tasks it has mastered move to a **regression** set, which should stay close to 100%.

## Making an agent more reliable

- Let code do the steps that never change.
- Give it a way to check its own result, such as tests, and let it try again.
- Stop and ask a person when the check fails.

## Common mistakes

- Running a changed prompt until it passes once, and then releasing it.
- Setting the temperature to 0 and expecting identical runs. Small differences can remain, and one early difference can change everything after it. Some newer models do not accept this setting at all.
- Counting a crashed test server as a failure of the agent. Record such errors separately and run those tries again.
- Multiplying success rates when the tries share a problem, such as a full disk. They are then not independent.

## What the research shows

The tau-bench paper (2024) introduced pass^k with simulated customer service. The best agents of the time solved fewer than half of the tasks, and in the shop tasks fewer than **25%** were solved in all of 8 tries.

# Objectives

- choose between pass@k and pass^k for a product, and compute both
- explain how two agents with the same average can differ in reliability
- compare two versions of an agent without being fooled by one lucky run

# Exercise

Write `reliability(tasks)`. Each task is a list of runs, `True` for a pass. There is at least one task, and all tasks have the same number of runs, at least 1. Return a dictionary with three numbers from 0 to 1, without rounding: `"average"` is the share of all runs that passed, `"any"` the share of tasks with at least one pass, and `"all"` the share of tasks where every run passed.

```python starter
def reliability(tasks):
    return {"average": 0, "any": 0, "all": 0}
```

```python solution
from statistics import fmean

def reliability(tasks):
    return {
        "average": fmean(run for runs in tasks for run in runs),
        "any": fmean(any(runs) for runs in tasks),
        "all": fmean(all(runs) for runs in tasks),
    }
```

```python checks
reliability([[True, True], [False, False]])  # => {"average": 0.5, "any": 0.5, "all": 0.5}
reliability([[True, False], [False, True]])  # => {"average": 0.5, "any": 1, "all": 0}
reliability([[True, True], [True, False], [True, True], [False, False]])  # => {"average": 0.625, "any": 0.75, "all": 0.5}
```

# Hints

- In Python, `True` counts as 1 and `False` as 0. So the average of a list of booleans is the share that is true, and `statistics.fmean` computes it.
- For `"average"`, the items are runs, so go through every run of every task. For the other two, there is one item per task.
- `any(runs)` is true if at least one run passed, and `all(runs)` is true if every one did.

# Learn more

- video | [Testing the Nondeterministic: Evals and Experiments for Agent Systems](https://www.youtube.com/watch?v=9lNEoDFuw_o&t=808s) | Felipe Perez, StreamNative | From 13:28: comparing two versions with repeated runs.
- read | [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) | Anthropic | The part on non-determinism compares pass@k and pass^k.
- read | [tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains](https://arxiv.org/abs/2406.12045) | Yao et al., 2024 | The paper that introduced pass^k.
