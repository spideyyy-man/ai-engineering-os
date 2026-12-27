---
title: Error analysis
minutes: 10
keywords: error analysis traces failure modes labelling labeling
---

Your assistant scores "87% helpful" on a dashboard. Users still complain, and nobody can say what to fix. The number was made for assistants in general. Your failures are your own.

Public benchmarks have the same limit. They are like a school exam: a good score is a good sign, but it does not tell you whether someone can do *your* job.

So do not start with a ready-made "hallucination score". Start with **error analysis**: read what your system really did, and write down what went wrong.

## The four steps

1. **Collect traces.** A **trace** is the full record of one request: the input, each step and tool call, and the answer.
2. **Take notes.** For each trace, decide pass or fail. For a fail, describe the first thing that went wrong.
3. **Group the notes** into a short list of failure types. A model can help you group them, but check its groups.
4. **Count.** Fix the most common or most harmful type first.

Why the **first** thing? Errors cause other errors. If a search returned the wrong document, the wrong answer that follows is not a second problem.

Write what you see, not what you think the cause is. "Offered Tuesday, but the calendar shows Tuesday full" is a useful note. "Hallucination" is not.

```check
An assistant looks up the wrong customer. Then it quotes a wrong price, and then it sends the quote in the wrong language. What do you note?
- [ ] Wrong price, because that costs the most money
- [x] Wrong customer, because the rest may follow from it
- [ ] All three, so that no failure is missed
- [ ] Hallucination, because that word covers all three
> The price and the language probably belong to the other customer. Fix the lookup, and see what is left the next time you read. Counting all three makes one problem look like three.
```

## Which traces to read

- **A random sample** shows how often each failure happens.
- **Suspicious traces** show failures faster: thumbs down, very long runs, users who asked the same thing again.

Use both, and keep them apart. Counts from suspicious traces say nothing about how common a failure is. If you have no users yet, write varied requests yourself and run them.

## When to stop reading

Stop when new traces no longer show new kinds of failure. Researchers who study interviews call this **saturation**. This simulation has eight kinds of failure, some common and some rare. It reads one trace after another and counts the kinds seen so far:

```python run
import numpy as np

rng = np.random.default_rng(3)
how_often = [0.65, 0.12, 0.08, 0.06, 0.04, 0.02, 0.015, 0.01, 0.005]
# number 0 is a pass, 1 is the most common failure, 8 the rarest
traces = rng.choice(len(how_often), size=400, p=how_often)

for read in (10, 20, 40, 100, 200, 400):
    seen = set(traces[:read].tolist()) - {0}
    print(f"after {read:>3} traces: {len(seen)} kinds, never seen: "
          f"{sorted(set(range(1, 9)) - seen)}")
```

The common kinds show up quickly, and those are the ones to fix first. The rare ones may stay hidden for hundreds of traces. Change the seed a few times. The details differ, and the pattern stays: many new kinds at the start, few later. A few dozen traces already give you things to fix, and the guide below recommends reading at least 100.

## Worked example

You read 40 traces of a support assistant. 26 pass and 14 fail:

| Failure type | Count | Share of failures |
|---|---|---|
| Wrong date format | 7 | 50% |
| Did not offer to pass the user to a person | 4 | 29% |
| Invented a refund rule | 3 | 21% |

A generic score would have told you "65% good". The list tells you what to do. The date bug is half of all failures and is a small fix in code. The invented rule is less common, but it can cost money, so it may deserve to go first.

```check
You fix the date format, and nothing else changes. What pass rate do you expect on similar traces?
- [ ] 65%, because the other failures are still there
- [ ] 100%, because the main cause is gone
- [x] About 82%, because 7 more of 40 traces now pass
- [ ] 50%, because half of the failures are gone
> 26 + 7 = 33 of 40, or 82.5%. This is an upper guess: some of these traces may have had a second problem behind the first. That is why you read again after a fix.
```

## Fix first, then measure

Not each failure needs an eval. If the prompt never said which date format to use, say it. Build a check for failures that remain after the obvious fix, or that would be bad if they came back.

## Who should do the reading

The people who know the subject. A developer may not notice that a legal or medical answer is subtly wrong. Ask two or three experts to label the same traces. If they disagree, the task is probably not defined clearly enough, and the model cannot guess what you meant.

Make it easy for them. Show an email as an email and a chart as a chart, with a pass or fail button and a box for notes. A simple page like this is quick to build.

## Common mistakes

- Making a list of possible failures before reading any traces. The list never ends, and it misses the real ones.
- Leaving the labels to people who do not know the subject.
- Reading traces only once. Do it again after each large change.

# Objectives

- turn a pile of traces into a short, counted list of failure types
- write a note that says what went wrong first, without guessing the cause
- choose what to fix first from how often and how badly it fails
- decide when you have read enough

# Exercise

`traces` is a list with the failure types noted for each trace. An empty list means the trace passed. No trace has the same type twice. Write `top_failures(traces)`, which returns `(type, count)` pairs, the most common first. Sort equal counts by name, from a to z.

```python starter
from collections import Counter

def top_failures(traces):
    counts = Counter()
    # Count every failure type, then sort the pairs
    return list(counts.items())
```

```python solution
from collections import Counter

def top_failures(traces):
    counts = Counter(failure for trace in traces for failure in trace)
    return sorted(counts.items(), key=lambda pair: (-pair[1], pair[0]))
```

```python checks
top_failures([["date"], [], ["tone", "date"], ["tone"], ["date"]])  # => [("date", 3), ("tone", 2)]
top_failures([["refund"], ["handoff"]])  # => [("handoff", 1), ("refund", 1)]
top_failures([["tone"], ["date", "tone"], ["refund", "date"], ["tone"]])  # => [("tone", 3), ("date", 2), ("refund", 1)]
top_failures([[], []])  # => []
```

# Hints

- You need one stream of failure types before you can count. A comprehension with two `for` parts gives you that, and empty lists disappear.
- `Counter` counts whatever you give it. Its `most_common()` is nearly right, but it leaves equal counts in the order it first saw them.
- Sort with a key that is a tuple. Python compares the first parts, and looks at the second only if they are equal. A minus sign puts the largest count first: `(-count, name)`.

# Learn more

- video | [LLM Evals: Common Mistakes](https://www.youtube.com/watch?v=GL0XhAj5LPE&t=1060s) | Hamel Husain | From 17:40: why reading traces pays off, and when to stop.
- read | [AI Evals: Everything You Need to Know](https://hamel.dev/blog/posts/evals-faq/) | Hamel Husain and Shreya Shankar | Answers to common questions, with advice on how many traces to read.
