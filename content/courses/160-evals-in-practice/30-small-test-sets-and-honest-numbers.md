---
title: Small test sets and honest numbers
minutes: 9
keywords: confidence interval Wilson sample size leakage overfitting offline online
---

"The new version is better: 83% instead of 67%!" With six test cases, that means one more correct answer.

Classic machine learning often has thousands of labelled examples. LLM projects often have 30. If you keep 20% of those for testing, that is **6 examples**, and one more correct answer moves the score by 17 points.

So write the uncertainty next to the score. A **confidence interval** gives the range of true rates that fit your result. "95%" means that the method catches the true rate in about 95 of 100 such tests.

## Worked example

All these results are about 83%, with their 95% intervals from Wilson's method:

| Correct | Interval | Width |
|---|---|---|
| 5 of 6 | **44% to 97%** | 53 points |
| 25 of 30 | **66% to 93%** | 26 points |
| 83 of 100 | **74% to 89%** | 15 points |
| 332 of 400 | **79% to 86%** | 7 points |

The first one says almost nothing. The third is useful, but it still cannot tell an 80% system from an 85% one. Four times as many examples make the interval about half as wide.

```check
A test gives 83 of 100 correct. You want an interval about half as wide. How many examples do you need in total?
- [ ] About 150
- [ ] About 200
- [x] About 400
- [ ] About 1,000
> The width shrinks with the square root of the number of examples, so half the width needs 4 times as many. This is why small gains are so expensive to prove.
```

A perfect score needs care as well. 10 of 10 has an interval from 72% to 100%, so "it never fails" is not what you have shown.

## Compare versions on the same cases

If you test two versions, run both on the same cases and look at those where they differ. That tells you more than two separate intervals, because easy and hard cases affect both versions in the same way.

## Two kinds of test set

| | Regression set | Random sample of real traffic |
|---|---|---|
| Cases | Picked by hand: past failures, edge cases, things that must never break | Picked by chance from what users send |
| Answers | "Did I break something?" | "How good is it for users?" |
| Good result | Nearly always 100% | Whatever is true, with its interval |
| Run it | On each change, like unit tests | Regularly |

Do not mix them up. Passing every hand-picked case does not mean that 100% of users get good answers. And a low score on a set of hard cases does not mean your product is bad.

## Leakage

**Leakage** means that the test is no longer secret. If a test example, or a reworded copy of it, is also in your prompt, the test is no longer fair. With small sets this happens easily. Tools that improve prompts for you can make it worse, by choosing the prompt that fits those few cases. Before you believe a big gain:

- Compare the prompt with the test set, and remove near copies.
- Test on examples that nobody has looked at yet.
- Release to a few users, and measure there.

```check
You try 20 prompt versions on the same 30 cases. The best one gets 27 of 30. You then run it on 30 new cases. What should you expect?
- [ ] About 27 again, because it is the best prompt
- [x] Probably fewer than 27
- [ ] Probably more than 27, because it has improved
- [ ] Nothing useful, because 30 cases are too few
> Among 20 versions, the winner is often good and also lucky on these 30 cases. The luck does not come along to the new ones. No test case was in the prompt, and still the number is too high, because you used the set to choose.
```

## Common mistakes

- Celebrating a gain of one or two cases.
- Reporting a percentage without the number of examples behind it.
- Relying on offline tests alone. Users change and models change, so keep checking samples of live traffic.

# Objectives

- compute a confidence interval for a pass rate and explain it in plain words
- estimate how many examples you need to see a given difference
- choose between a regression set and a random sample
- find ways in which a test set has leaked into your prompt or your choices

# Exercise

Write `wilson(correct, total)`, which returns the low and the high end of the 95% interval, as numbers between 0 and 1 rounded to 3 decimals. `total` is at least 1. With `p = correct / total` and `z = 1.96`: the middle is `(p + z*z / (2*total)) / (1 + z*z / total)`, and the distance to each end is `z * sqrt(p*(1-p) / total + z*z / (4*total*total)) / (1 + z*z / total)`.

```python starter
from math import sqrt

def wilson(correct, total):
    z = 1.96
    p = correct / total
    return p, p
```

```python solution
from math import sqrt

def wilson(correct, total):
    z = 1.96
    p = correct / total
    scale = 1 + z**2 / total
    middle = (p + z**2 / (2 * total)) / scale
    distance = z * sqrt(p * (1 - p) / total + z**2 / (4 * total**2)) / scale
    return round(middle - distance, 3), round(middle + distance, 3)
```

```python checks
wilson(5, 6)  # => (0.436, 0.97)
wilson(83, 100)  # => (0.745, 0.891)
wilson(10, 10)  # => (0.722, 1)
```

# Hints

- The formula has the same bottom part in both places, `1 + z*z / total`. Give it a name and compute it once.
- Inside the square root there are two parts that you add: `p*(1-p) / total` and `z*z / (4*total*total)`. Watch the brackets: `a / 4 * b` divides by 4 and then multiplies by `b`.
- The result is `middle - distance` and `middle + distance`. Round only at the end, with `round(value, 3)`.

# Learn more

- video | [LLM Evals: Common Mistakes](https://www.youtube.com/watch?v=GL0XhAj5LPE&t=1286s) | Hamel Husain | From 21:26: test sets with six examples, leakage and online checks.
- read | [Confidence intervals for proportions](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm) | NIST Engineering Statistics Handbook | The formula used in the exercise.
