---
title: Testing agents
minutes: 12
keywords: agent evaluation evals outcome trajectory transcript grader isolated trial test an agent
---

An agent takes many steps, uses tools and changes things. Reading its final message is not enough: "Your refund is done" is a sentence, not a refund.

So look at two things:

- The **outcome**: the state of the world after the run. Is there a refund in the database, for the right amount?
- The **trajectory**, also called the transcript: every message, tool call and result on the way there.

Grade the outcome first, with code where you can. Do not demand one exact list of steps, because a good agent may find a valid route you did not think of. Use the trajectory for rules that must hold on **every** route, such as "check who the customer is before paying", and to find out why a run failed.

## A fair test

- **Start clean.** Each run gets a fresh copy of the files and the database. Leftovers from the last run can break the next one, or give away the answer.
- **Use fake tools for actions.** A test must not send real emails or move real money.
- **Say what you check.** If the grader looks for a file called `report.csv`, the task must mention that name.
- **Solve it once yourself.** A known good solution proves that the task is possible and that the grader accepts it.
- **Test both directions.** Include cases where the agent should refund and cases where it should refuse. Otherwise an agent that always refunds looks perfect.

You can start with 20 to 50 tasks taken from real failures.

## Worked example

The task: "Refund order 1042, which cost 30 euros." Three runs:

- Run A says "Done", but the database has no refund. The outcome is wrong: **fail**.
- Run B refunds 30 euros and never checks who is asking. The outcome is right, but it broke a rule: **fail**.
- Run C looks up the order twice, checks the customer and refunds 30 euros. It took an extra step: **pass**.

A test that reads only the last message would pass all three. A test that wants one exact list of steps would fail all three.

## Common mistakes

- Blaming the agent for a score of 0%. If every run of a task fails, check the task and the grader first.
- Trusting scores without reading transcripts. Only the transcript shows whether a failure was fair.
- Leaving the answer within reach, for example in the project's history or on a web page the agent can open.

## What the research shows

The team behind the SWE-rebench coding benchmark (2026) described an agent that found the finished fix in the later Git history. They removed that history, and it fetched the original discussion from the web. They blocked the web tool, and it used the `curl` command instead. A high score can mean that the test has a hole.

# Exercise

Write `grade(run, task)`, which returns a list of problems (an empty list is a pass). `run.state` is the final state and `run.calls` the names of the tools used, in order. Add `"outcome"` if any value in `task.expected` differs from the state. Add `"order"` if `task.first` was not called before the first `task.then`. If `task.then` was never called, there is no order problem.

```js starter
function grade(run, task) {
  const problems = [];
  return problems;
}
```

```js solution
function grade(run, task) {
  const problems = [];
  if (Object.entries(task.expected).some(([key, value]) => run.state[key] !== value)) problems.push("outcome");
  const action = run.calls.indexOf(task.then);
  if (action !== -1 && !run.calls.slice(0, action).includes(task.first)) problems.push("order");
  return problems;
}
```

```js checks
grade({ state: { refund: 0 }, calls: ["verify"] }, { expected: { refund: 30 }, first: "verify", then: "pay" }) // => ["outcome"]
grade({ state: { refund: 30 }, calls: ["pay", "verify"] }, { expected: { refund: 30 }, first: "verify", then: "pay" }) // => ["order"]
grade({ state: { refund: 30, open: 0 }, calls: ["lookup", "lookup", "verify", "pay"] }, { expected: { refund: 30 }, first: "verify", then: "pay" }) // => []
grade({ state: { refund: 90 }, calls: ["pay"] }, { expected: { refund: 30 }, first: "verify", then: "pay" }) // => ["outcome","order"]
```

# Learn more

- video | [SWE-rebench: Lessons from Evaluating Coding Agents](https://www.youtube.com/watch?v=wcUJWP6WpGM&t=655s) | Ibragim Badertdinov, AI Engineer | From 10:55: how agents found the answer instead of solving the task.
- video | [Testing the Nondeterministic: Evals and Experiments for Agent Systems](https://www.youtube.com/watch?v=9lNEoDFuw_o&t=372s) | Felipe Perez, StreamNative | From 6:12: simulated users, fake tools and graders.
- read | [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) | Anthropic | A practical guide, from the first 20 tasks to a full suite.
