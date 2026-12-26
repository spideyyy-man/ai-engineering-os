---
title: Error analysis
minutes: 12
keywords: error analysis traces failure modes labelling labeling
---

Public benchmarks compare general models. They are like a school exam: a good score is a good sign, but it does not tell you whether someone can do *your* job. For your product, you need tests about your own tasks.

Do not start with a ready-made "hallucination score". Start with **error analysis**: read what your system really did, and write down what went wrong.

1. **Collect traces.** A trace is the full record of one request: the input, each step and tool call, and the answer.
2. **Take notes.** For each trace, decide pass or fail. For a fail, describe the first thing that went wrong.
3. **Group the notes** into a short list of failure types. A model can help you group them, but check its groups.
4. **Count.** Fix the most common or most harmful type first.

## When to stop reading

Stop when new traces no longer show new kinds of failure. Researchers who study interviews call this **saturation**. It often comes sooner than people expect. A few dozen traces already give you things to fix, and the guide below recommends reading at least 100.

## Worked example

You read 40 traces of a support assistant. 26 pass and 14 fail:

- wrong date format: 7
- did not offer to pass the user to a person: 4
- invented a refund rule: 3

A generic score would have told you "65% good". The list tells you what to do. The date bug is half of all failures and is a small fix in code. The invented rule is less common, but it can cost money, so it may deserve to go first.

## Who should do the reading

The people who know the subject. A developer may not notice that a legal or medical answer is subtly wrong. Ask two or three experts to label the same traces. If they disagree, the task is probably not defined clearly enough, and the model cannot guess what you meant.

Make it easy for them. Show an email as an email and a chart as a chart, with a pass or fail button and a box for notes. A simple page like this is quick to build.

## Common mistakes

- Making a list of possible failures before reading any traces. The list never ends, and it misses the real ones.
- Leaving the labels to people who do not know the subject.
- Reading traces only once. Do it again after each large change.

# Exercise

`traces` is a list with the failure types noted for each trace. An empty list means the trace passed. Write `topFailures(traces)`, which returns `[type, count]` pairs, the most common first. Sort equal counts by name.

```js starter
function topFailures(traces) {
  const counts = {};
  return Object.entries(counts);
}
```

```js solution
function topFailures(traces) {
  const counts = {};
  for (const type of traces.flat()) counts[type] = (counts[type] ?? 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
```

```js checks
topFailures([["date"], [], ["tone", "date"], ["tone"], ["date"]]) // => [["date",3],["tone",2]]
topFailures([["refund"], ["handoff"]]) // => [["handoff",1],["refund",1]]
topFailures([[], []]) // => []
```

# Learn more

- video | [LLM Evals: Common Mistakes](https://www.youtube.com/watch?v=GL0XhAj5LPE&t=1060s) | Hamel Husain | From 17:40: why reading traces pays off, and when to stop.
- read | [AI Evals: Everything You Need to Know](https://hamel.dev/blog/posts/evals-faq/) | Hamel Husain and Shreya Shankar | Answers to common questions, with advice on how many traces to read.
