---
title: Working with coding agents
minutes: 9
keywords: coding agent Claude Code Codex Cursor Copilot vibe coding plan tests diff code review pull request small changes
---

An agent can work for ten minutes, report success, and still hand you a change that breaks something you never mentioned. The way you give the task and check the result prevents most of this.

A **coding agent** reads your project, edits files and runs commands until it thinks the job is done. Two things are hard for it: knowing what you want, and knowing when it has finished. Your work moves to those two places.

## Five habits

1. **Write a clear task.** Name the place, the symptom, the result you want and what must not change. Say what the code cannot show, such as a decision from a meeting.
2. **Ask for a plan first** when the change touches several files or you are unsure of the approach. A wrong plan is quicker to correct than wrong code. For a tiny fix, skip it.
3. **Make tests the finish line.** Without a check, the agent stops when the work looks done. For a bug, ask for a test that fails now and passes after the fix.
4. **Keep changes small.** One change should do one thing. It is easier to review and easier to undo.
5. **Read the diff.** The diff shows what changed. The agent's summary only says what it believes it changed.

```check
You ask for a bug fix. The agent changes the code, then writes a test, and the test passes at once. What is still missing?
- [ ] A second agent that agrees with the first
- [ ] A longer summary of the change
- [ ] A test for every other function in the file
- [x] Proof that the test fails without the fix
> A test that would also pass on the old code proves nothing. Undo the fix, or run the test on the old version, and see it fail first.
```

Put rules that apply to every task, such as the test command and folders that must not change, in the instruction file that your tool reads at the start. Then you do not repeat them.

## Worked example

A shop offers free delivery from 50 euros. An order of exactly 50 euros still pays 4.90.

"Fix delivery" is a weak task. This one is better:

```text
Orders of exactly 50.00 euros pay 4.90 for delivery.
They should pay 0. Look at src/price.js.
First add a failing test for 50.00. Then fix the code.
Keep the existing tests. Change no other files.
Show me the test command and its output.
```

Two agents return a diff, and all tests pass in both:

- **Diff A**: `price.js` has 1 line added and 1 removed, and `price.test.js` has 6 added. That is **8 changed lines**.
- **Diff B**: `price.js` is the same. `price.test.js` has 2 lines added and 5 removed, and `checkout.js` has 140 added and 95 removed. That is 2 + 7 + 235 = **244 changed lines**.

Diff B edited a file you had excluded and removed lines from an old test. Green tests mean little if the tests were weakened. Send it back.

Git shows you these numbers. This command compares your branch with `main`:

```bash
git diff --stat main
```

## When to do it yourself

- The change is one line and you know where it goes. Describing it takes longer.
- You cannot say what "right" means yet. Decide that first, perhaps with a quick prototype that you throw away.
- Nobody on the team could review the result, for example in code that protects passwords.

## Common mistakes

- Accepting "all tests pass" without the command and its output.
- Asking for five features at once. You then review one large mixture.
- Correcting the same misunderstanding again and again. Start fresh with a better task.
- Merging code you cannot explain. You are still responsible for it.

## What the research shows

**Passing tests is not enough.** In a METR note (2026), project maintainers reviewed 296 AI-written changes. Roughly **half** of those that passed the benchmark's tests would not have been merged, even after allowing for differences between reviewers. The agents had one attempt and no feedback, so the result shows the value of review, not a fixed limit.

**Speed is hard to judge.** METR's 2025 trial had 16 experienced developers do 246 tasks in projects they knew well. With AI they took **19% longer**, but believed they had been 20% faster. In a later study, developers from the first trial took about 18% less time with AI. For newly recruited developers it was only about 4%. Both results are uncertain enough to include no gain at all, and METR calls this data weak, partly because some developers refused to work without AI.

```check
Your team feels about 30% faster since it started to use an agent. What is the best next step?
- [ ] Report 30%, because the team knows its own work
- [x] Time similar tasks with and without the agent
- [ ] Report 19% slower, because a trial found that
- [ ] Count the lines of code the agent wrote
> In the 2025 trial, people felt faster while they were slower, so a feeling is weak evidence. A result from other people and older tools is not yours either. More lines are not more value.
```

# Objectives

- write a task that a coding agent can finish and check
- decide from a diff whether to accept a change
- judge whether AI saves you time without relying on a feeling

# Exercise

Write `reviewDiff(files, allowed, maxLines)`. Each file has `path`, `added` and `removed` (numbers of lines). Return a list of warnings in this order: `"scope"` if any path is not exactly in `allowed`, `"tests"` if a path that contains `.test.` has removed lines, and `"size"` if all added and removed lines together are more than `maxLines`.

```js starter
function reviewDiff(files, allowed, maxLines) {
  const warnings = [];
  return warnings;
}
```

```js solution
function reviewDiff(files, allowed, maxLines) {
  const warnings = [];
  if (files.some((f) => !allowed.includes(f.path))) warnings.push("scope");
  if (files.some((f) => f.path.includes(".test.") && f.removed > 0)) warnings.push("tests");
  const total = files.reduce((sum, f) => sum + f.added + f.removed, 0);
  if (total > maxLines) warnings.push("size");
  return warnings;
}
```

```js checks
reviewDiff([{ path: "price.js", added: 1, removed: 1 }, { path: "price.test.js", added: 6, removed: 0 }], ["price.js", "price.test.js"], 100) // => []
reviewDiff([{ path: "price.js", added: 1, removed: 1 }, { path: "price.test.js", added: 2, removed: 5 }, { path: "checkout.js", added: 140, removed: 95 }], ["price.js", "price.test.js"], 100) // => ["scope","tests","size"]
reviewDiff([{ path: "a.js", added: 60, removed: 40 }], ["a.js"], 100) // => []
reviewDiff([{ path: "a.js", added: 60, removed: 41 }], ["a.js"], 100) // => ["size"]
```

# Hints

- Each warning is a separate yes or no question about the whole list. `some` answers whether at least one file matches.
- Ask the three questions in the order of the task, and push the word when the answer is yes.
- For the size, add `added` and `removed` over all files, then compare with `>`. Exactly `maxLines` is still allowed.

# Learn more

- video | [Claude Code best practices](https://www.youtube.com/watch?v=gv0WHhKelSE) | Cal Rueb, Anthropic | A 26-minute conference talk from May 2025, by the company that makes the tool. The guide below is newer.
- read | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices) | Claude Code documentation | Specific tasks, checks the agent can run, and rules it cannot skip. Much of it applies to other coding agents.
- read | [Small CLs](https://google.github.io/eng-practices/review/developer/small-cls.html) | Google Engineering Practices | Why small changes are easier to review. A CL is one change sent for review.
- read | [Many SWE-bench-Passing PRs Would Not Be Merged into Main](https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/) | METR, 2026 | What maintainers thought of code that had passed the tests.
- read | [Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://arxiv.org/abs/2507.09089) | Becker et al., METR, 2025 | The trial that found a 19% slowdown.
- read | [We are Changing our Developer Productivity Experiment Design](https://metr.org/blog/2026-02-24-uplift-update/) | METR, 2026 | The later figures, and why METR does not fully trust them.
