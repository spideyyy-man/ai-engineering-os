---
title: Once or every time
minutes: 10
keywords: pass@k pass^k reliability consistency repeated trials non-deterministic agent
---

Run the same agent on the same task twice and you may get a pass and a fail. One run per task therefore tells you little. Run each task several times, and decide which question you are asking:

- **pass@k**: does **at least one** of k tries succeed? This fits when you can check the results and keep the best one, such as code with tests.
- **pass^k**: do **all** k tries succeed? This fits when each try is a real customer.

If every try succeeds with probability p, independently of the others:

```python
at_least_one = 1 - (1 - p) ** k
all_of_them = p ** k
```

With one try, the two are equal. With more tries, the first goes up and the second goes down.

## Worked example

An agent succeeds 75% of the time, and you run it 3 times:

- At least one success: 1 - 0.25 x 0.25 x 0.25 = **98%**.
- All three succeed: 0.75 x 0.75 x 0.75 = **42%**.

It is the same agent, and both numbers are true. Always say which one you report.

The average can hide a big difference too. Two agents both pass 50% of all runs:

- Agent A always solves half of the tasks and never solves the others. Its pass^3 is **50%**, and you know which tasks to work on.
- Agent B has an even chance on every task. Its pass^3 is only 0.5 x 0.5 x 0.5 = **12.5%**, and no task is safe.

## Did my change help?

Run the old and the new version on the same tasks, several times each, and compare. Look at cost and time as well as success. A gain on one run of each may be luck.

Then keep two sets. Tasks the agent still finds hard show **progress**. Tasks it has mastered move to a **regression** set, which should stay close to 100%.

## Common mistakes

- Running a changed prompt until it passes once, and then releasing it.
- Setting the temperature to 0 and expecting identical runs. Small differences remain, and one early difference can change everything after it.
- Counting a crashed test server as a failure of the agent. Record such errors separately and run those tries again.
- Multiplying success rates when the tries share a problem, such as a full disk. They are then not independent.

## What the research shows

The tau-bench paper (2024) introduced pass^k with simulated customer service. The best agents of the time solved fewer than half of the tasks, and in the shop tasks fewer than **25%** were solved in all of 8 tries.

# Exercise

Write `reliability(tasks)`. Each task is a list of runs, `true` for a pass, and all tasks have the same number of runs. Return `{ average, any, all }`: the share of all runs that passed, the share of tasks with at least one pass, and the share of tasks where every run passed.

```js starter
function reliability(tasks) {
  return { average: 0, any: 0, all: 0 };
}
```

```js solution
function reliability(tasks) {
  const share = (list, test) => list.filter(test).length / list.length;
  return {
    average: share(tasks.flat(), (run) => run),
    any: share(tasks, (runs) => runs.some((run) => run)),
    all: share(tasks, (runs) => runs.every((run) => run)),
  };
}
```

```js checks
reliability([[true, true], [false, false]]) // => {"average":0.5,"any":0.5,"all":0.5}
reliability([[true, false], [false, true]]) // => {"average":0.5,"any":1,"all":0}
reliability([[true, true], [true, false], [true, true], [false, false]]) // => {"average":0.625,"any":0.75,"all":0.5}
```

# Learn more

- video | [Testing the Nondeterministic: Evals and Experiments for Agent Systems](https://www.youtube.com/watch?v=9lNEoDFuw_o&t=808s) | Felipe Perez, StreamNative | From 13:28: comparing two versions with repeated runs.
- read | [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) | Anthropic | The part on non-determinism compares pass@k and pass^k.
- read | [tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains](https://arxiv.org/abs/2406.12045) | Yao et al., 2024 | The paper that introduced pass^k.
