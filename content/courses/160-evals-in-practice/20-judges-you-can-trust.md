---
title: Judges you can trust
minutes: 12
keywords: LLM as judge grader agreement true positive rate binary
---

You ask a model to grade 1,000 answers, and it says 92% are good. Should you believe it? A judge that says "good" to nearly everything would report the same number.

Some failures can be checked with code. For others, such as tone, you can ask a model to be the **judge**. A judge is one more model that can be wrong, so test it before you rely on it.

## Writing the judge

- **One judge for each failure type.** "Is this correct?" is too much to ask at once. "Does the reply offer to pass the user to a person?" can be checked.
- **Pass or fail, not 1 to 5.** Nobody knows exactly what a 3 means, so scores drift. In the end you must decide "good enough or not" anyway.
- **Show examples.** Two or three real passes and fails from your own labels tell the judge where your line is.
- **Ask for the reason first, then the verdict.** You can read the reasons when the judge is wrong.

```text
You check one thing: does the reply offer to pass the user to a person?
PASS: it offers this, or the user has no unsolved problem.
FAIL: the user has asked twice or is upset, and no offer is made.

Example, FAIL: "I am sorry, please try again later."
Reason: third request about the same problem, no person offered.

Give one sentence with your reason. Then write PASS or FAIL.
```

## Testing the judge

Label some traces by hand, run the judge on them, and compare. Do not use only the overall agreement. Use two numbers:

- **Pass accuracy**: of the traces that **you passed**, how many did the judge pass?
- **Fail accuracy**: of the traces that **you failed**, how many did the judge fail?

In statistics these are called the true positive rate and the true negative rate.

## Worked example

You label 100 traces: 80 pass and 20 fail.

A lazy judge that passes everything agrees with you **80%** of the time. It also finds **none** of the 20 failures, so it is useless.

A better judge passes 72 of your 80 passes and fails 17 of your 20 fails:

- on passes: 72 / 80 = **90%**
- on fails: 17 / 20 = **85%**

You may also meet **Cohen's kappa**. It asks how much two graders agree beyond what chance would give, so 0 means "no better than chance" and 1 means "always":

```python run
import numpy as np

def kappa(table):
    total = table.sum()
    agree = np.trace(table) / total
    by_chance = (table.sum(axis=0) * table.sum(axis=1)).sum() / total ** 2
    return (agree - by_chance) / (1 - by_chance)

#                  judge passes, judge fails
lazy = np.array([[80, 0],       # you passed
                 [20, 0]])      # you failed
better = np.array([[72, 8],
                   [3, 17]])

for name, table in [("lazy", lazy), ("better", better)]:
    print(f"{name:<7} agreement {np.trace(table) / table.sum():.0%}, "
          f"kappa {kappa(table):.2f}")
lazy, better
```

The lazy judge agrees in 80 of 100 cases and still gets a kappa of 0. Write the table of the opposite judge, the one that fails everything: its kappa is 0 as well. Kappa is one number for a report. To repair a judge you still need the two accuracies, because they say which kind of mistake it makes.

```widget
judge-agreement
```

```check
You use this judge as an alarm that sends each FAIL to a person. In a new batch, 950 answers are good and 50 are bad. About how many of the alarms are false?
- [ ] 10%, because the judge is right on 90% of passes
- [ ] 15%, because it is right on 85% of fails
- [ ] None, because it was tested on real labels
- [x] About two thirds of them
> It wrongly fails 10% of 950 = 95 good answers and catches 85% of 50, about 42 bad ones. So 95 of 137 alarms are false, or 69%. When failures are rare, even a good judge raises many false alarms.
```

## Correcting the result

This judge makes known mistakes, so you can allow for them. Say it passes 75% of new traces. The formula is:

`true rate = (judge rate + fail accuracy - 1) / (pass accuracy + fail accuracy - 1)`

Here that is `(0.75 + 0.85 - 1) / (0.90 + 0.85 - 1) = 0.60 / 0.75 = 0.80`. The real pass rate is nearer to 80%.

Test the formula on traces where the truth is known, because the code makes them up:

```python run
rng = np.random.default_rng(0)
really_good, on_passes, on_fails, traces = 0.80, 0.90, 0.85, 10_000

good = rng.random(traces) < really_good
right = rng.random(traces) < np.where(good, on_passes, on_fails)
verdict = np.where(right, good, ~good)        # what the judge says

judge_rate = verdict.mean()
corrected = (judge_rate + on_fails - 1) / (on_passes + on_fails - 1)
print(f"judge says {judge_rate:.1%}, corrected {corrected:.1%}, "
      f"truth {good.mean():.1%}")
```

Set `really_good` to 0.95: the judge still reports far too little. Then set `traces` to 100 and change the seed a few times. The correction is right on average, and shaky for a small batch.

This works only if the new traces are similar to the ones you labelled, and it is less exact when you have few labels. If the two accuracies add up to about 1, the judge is guessing, and no formula can save it.

## Keep three groups of labels

| Group | Use it to |
|---|---|
| Examples | Show the judge what pass and fail look like, inside its prompt |
| Development | Compare versions of the judge's prompt |
| Test | Measure the final judge, once |

Aim for a good number of fails in each group. With only 5 fails, one mistake moves the fail accuracy by 20 points.

```check
A judge gets 97% on both numbers. Then you notice that 8 of the 30 test traces are also examples in its prompt. What do you do?
- [x] Replace those 8 with new labelled traces and test again
- [ ] Keep the result, because 22 traces are clean
- [ ] Remove the examples from the prompt and keep the 97%
- [ ] Lower the result to about 71%, for 22 of 30
> The judge has seen the answers to those 8, so they make it look better than it is. If you remove the examples, you have a different judge, and that one needs its own test.
```

## Common mistakes

- Putting the test traces into the judge's prompt as examples.
- Testing the judge once. Test it again when you change its prompt or its model.
- Using a judge for something that code can check, such as length or format.

## What the research shows

Shankar et al. (2024) watched people build graders and saw **criteria drift**: people need rules to grade outputs, but grading outputs is what helps them find the rules. So expect to change your definition of "good" after the first round, and then label the early examples again.

# Objectives

- write a judge that checks one failure and answers pass or fail
- measure a judge with two numbers, and explain why overall agreement can mislead
- correct a pass rate for the known mistakes of the judge
- keep test labels out of the judge's prompt

# Exercise

`human` and `judge` are lists with `True` for pass and `False` for fail, in the same order of traces. Write `agreement(human, judge)`. It returns two numbers from 0 to 1: the share of your passes that the judge passed, and the share of your fails that the judge failed. `human` always contains at least one pass and one fail. Do not round.

```python starter
def agreement(human, judge):
    # Overall agreement hides a lazy judge
    same = sum(h == j for h, j in zip(human, judge)) / len(human)
    return same, same
```

```python solution
def agreement(human, judge):
    def share(label):
        verdicts = [j for h, j in zip(human, judge, strict=True) if h == label]
        return verdicts.count(label) / len(verdicts)

    return share(True), share(False)
```

```python checks
agreement([True, True, True, True, False], [True, True, True, True, True])  # => (1, 0)
agreement([True, True, True, True, False, False], [True, True, True, False, False, True])  # => (0.75, 0.5)
agreement([False, True], [False, True])  # => (1, 1)
```

# Hints

- Both numbers ask the same question for a different label: of the traces that *you* gave this label, how many got it from the judge? One inner function can answer both.
- The two lists have the same order, so `zip(human, judge)` gives you both labels of one trace at a time.
- First keep only the judge's verdicts where your label is the one you ask about. Then divide `verdicts.count(label)` by the length of that list.

# Learn more

- video | [LLM Evals: Common Mistakes](https://www.youtube.com/watch?v=GL0XhAj5LPE&t=734s) | Hamel Husain | From 12:14: one judge for each failure, and pass or fail instead of a scale.
- read | [Who Validates the Validators?](https://arxiv.org/abs/2404.12272) | Shankar et al., 2024 | A study of people building graders, and of how their criteria change.
