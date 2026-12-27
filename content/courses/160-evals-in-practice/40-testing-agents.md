---
title: Testing agents
minutes: 10
keywords: agent evaluation evals outcome trajectory transcript grader isolated trial test an agent
---

An agent takes many steps, uses tools and changes things. Reading its final message is not enough: "Your refund is done" is a sentence, not a refund.

So look at two things:

- The **outcome**: the state of the world after the run. Is there a refund in the database, for the right amount?
- The **trajectory**, also called the transcript: every message, tool call and result on the way there.

Grade the outcome first, with code where you can. Do not demand one exact list of steps, because a good agent may find a valid route you did not think of. Use the trajectory for rules that must hold on **every** route, such as "check who the customer is before paying", and to find out why a run failed.

## Worked example

The task: "Refund order 1042, which cost 30 euros." Three runs:

| Run | What happened | Outcome | Rule | Result |
|---|---|---|---|---|
| A | Says "Done", but the database has no refund | wrong | kept | **fail** |
| B | Refunds 30 euros and never checks who is asking | right | broken | **fail** |
| C | Looks up the order twice, checks the customer, refunds 30 euros | right | kept | **pass** |

Run C took an extra step. That may cost a little, but the job is done.

A test that reads only the last message would pass all three. A test that wants one exact list of steps would fail all three.

```check
A coding agent must fix a bug. Which grader is best as the main one?
- [x] The new and the old tests all pass
- [ ] The agent opened the file with the bug first
- [ ] The agent's last message says the bug is fixed
- [ ] The change is the same as the one a person made
> Tests check the state of the code, whatever route the agent took. A bug can often be fixed in several ways, so comparing with one human change rejects good work.
```

## A fair test

- **Start clean.** Each run gets a fresh copy of the files and the database. Leftovers from the last run can break the next one, or give away the answer. The block below shows it.
- **Use fake tools for actions.** A test must not send real emails or move real money.
- **Say what you check.** If the grader looks for a file called `report.csv`, the task must mention that name.
- **Solve it once yourself.** A known good solution proves that the task is possible and that the grader accepts it.
- **Test both directions.** Include cases where the agent should refund and cases where it should refuse. Otherwise an agent that always refunds looks perfect.

You can start with 20 to 50 tasks taken from real failures.

This fake agent follows a fixed script with a bug: it never checks who is asking. The grader looks at the outcome only, the way many first versions do:

```python run
from copy import deepcopy

start = {"1042": {"price": 30, "refund": 0}}

def agent(database, works):
    if works:
        database["1042"]["refund"] = database["1042"]["price"]
        return ["lookup_order", "refund_order"]
    return ["lookup_order"]             # says "Done" and refunds nothing

def outcome_is_right(database):
    return database["1042"]["refund"] == 30

fresh_copy = False   # try True
database = deepcopy(start)
for number, works in enumerate([True, False, False], start=1):
    if fresh_copy:
        database = deepcopy(start)
    calls = agent(database, works)
    print(f"run {number}: {outcome_is_right(database)!s:<5} {calls}")
```

Runs 2 and 3 pass, although they did nothing: the refund from run 1 is still there. Set `fresh_copy` to `True` and they fail, as they should. Run 1 still passes without a customer check. Add a rule that `"verify_customer"` must be in `calls`, and the grader finds that too.

Here is what one task needs:

```json
{
  "task": "Refund order 1042. The customer is asking by chat.",
  "start": { "orders": { "1042": { "price": 30, "refund": 0 } } },
  "expected": { "refund": 30 },
  "rule": "verify_customer comes before refund_order",
  "limits": { "steps": 15, "minutes": 5 }
}
```

If the agent talks with a user, a second model can play that user. Give it a goal and the facts it knows, and check its side of the talk too. A simulated user can also make mistakes.

```check
A task has failed in all 20 runs, with three different models. What do you check first?
- [ ] Whether a larger model can solve the task
- [ ] Whether the agent needs more steps
- [ ] Whether the prompt says to try harder
- [x] Whether the task and the grader are right
> Capable models rarely fail a sensible task every time. More often the task leaves out something that the grader wants, such as a file name, or the grader rejects valid results. Run your own known good solution through the grader.
```

## Common mistakes

- Blaming the agent for a score of 0% before you check the task.
- Trusting scores without reading transcripts. Only the transcript shows whether a failure was fair.
- Leaving the answer within reach, for example in the project's history or on a web page the agent can open.

## What the research shows

The team behind the SWE-rebench coding benchmark (2026) described an agent that found the finished fix in the later Git history. They removed that history, and the agent looked for the answer on the web. The company Cursor (2026) closed both routes in another coding benchmark, and the score of one leading model fell from 87% to **73%**. A high score can mean that the test has a hole.

# Objectives

- grade an agent run by its outcome and by rules that hold on every route
- set up a task that starts clean, is possible and tests both directions
- find out whether a failure belongs to the agent, the task or the grader
- spot ways in which an agent could find the answer instead of doing the work

# Exercise

Write `grade(run, task)`, which returns a list of problems (an empty list is a pass). `run["state"]` is the final state and `run["calls"]` the names of the tools used, in order.

- Add `"outcome"` if any value in `task["expected"]` differs from the state. A key that is missing from the state counts as different. Expected values are never `None`.
- Then add `"order"` if `task["first"]` was not called before the first `task["then"]`. If `task["then"]` was never called, there is no order problem.

```python starter
def grade(run, task):
    problems = []
    # Outcome first, then the order of the calls
    return problems
```

```python solution
def grade(run, task):
    problems = []
    state, calls = run["state"], run["calls"]
    if any(state.get(key) != value for key, value in task["expected"].items()):
        problems.append("outcome")
    if task["then"] in calls and task["first"] not in calls[:calls.index(task["then"])]:
        problems.append("order")
    return problems
```

```python checks
grade({"state": {"refund": 0}, "calls": ["verify"]}, {"expected": {"refund": 30}, "first": "verify", "then": "pay"})  # => ["outcome"]
grade({"state": {"refund": 30}, "calls": ["pay", "verify"]}, {"expected": {"refund": 30}, "first": "verify", "then": "pay"})  # => ["order"]
grade({"state": {"refund": 30, "open": 0}, "calls": ["lookup", "lookup", "verify", "pay"]}, {"expected": {"refund": 30}, "first": "verify", "then": "pay"})  # => []
grade({"state": {"refund": 90}, "calls": ["pay"]}, {"expected": {"refund": 30}, "first": "verify", "then": "pay"})  # => ["outcome", "order"]
grade({"state": {}, "calls": []}, {"expected": {"refund": 30}, "first": "verify", "then": "pay"})  # => ["outcome"]
```

# Hints

- Handle the two problems separately, first the outcome and then the order. A run can have both.
- For the outcome, go through `task["expected"].items()` and compare each value with `state.get(key)`. Writing `state[key]` stops with a `KeyError` when the agent never set that value. Extra values in the state do not matter.
- For the order, `calls.index(name)` gives the first position, but raises a `ValueError` if the name is not there. So check `name in calls` first. Then look for `task["first"]` in the calls before that position.

# Learn more

- video | [SWE-rebench: Lessons from Evaluating Coding Agents](https://www.youtube.com/watch?v=wcUJWP6WpGM&t=655s) | Ibragim Badertdinov, AI Engineer | From 10:55: how agents found the answer instead of solving the task.
- video | [Testing the Nondeterministic: Evals and Experiments for Agent Systems](https://www.youtube.com/watch?v=9lNEoDFuw_o&t=372s) | Felipe Perez, StreamNative | From 6:12: simulated users, fake tools and graders.
- read | [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) | Anthropic | A practical guide, from the first 20 tasks to a full suite.
- read | [Reward hacking is swamping model intelligence gains](https://cursor.com/blog/reward-hacking-coding-benchmarks) | Cursor, 2026 | How scores change when the agent can no longer look up the answer.
