---
title: Small test sets and honest numbers
minutes: 12
keywords: confidence interval Wilson sample size leakage overfitting offline online
---

Classic machine learning often has thousands of labelled examples. LLM projects often have 30. If you keep 20% of those for testing, that is **6 examples**, and one more correct answer moves the score by 17 points.

So write the uncertainty next to the score. A **confidence interval** gives the range of true rates that fit your result.

## Worked example

Two results, both "83%", with their 95% intervals from Wilson's method:

- 5 of 6 correct: from **44% to 97%**
- 83 of 100 correct: from **74% to 89%**

The first one says almost nothing. The second one is useful, but it still cannot tell an 80% system from an 85% one.

## Two kinds of test set

**A regression set** is like unit tests. You pick the cases by hand: past failures, edge cases, things that must never break. You want it to pass almost always, and you run it on each change.

**A random sample of real traffic** tells you how good the system is for users. It must be random, or the number means nothing.

Do not mix them up. Passing every hand-picked case does not mean that 100% of users get good answers. And a low score on a set of hard cases does not mean your product is bad.

## Leakage

If a test example, or a reworded copy of it, is also in your prompt, the test is no longer fair. With small sets this happens easily, and tools that improve prompts for you can make it worse by choosing the prompt that fits those few cases. Before you believe a big gain:

- Compare the prompt with the test set, and remove near copies.
- Test on examples that nobody has looked at yet.
- Release to a few users, and measure there.

## Common mistakes

- Celebrating a gain of one or two cases.
- Reporting a percentage without the number of examples behind it.
- Relying on offline tests alone. Users change and models change, so keep checking samples of live traffic.

# Exercise

Write `wilson(correct, total)`, which returns the low and high end of the 95% interval, rounded to 3 decimals. With `p = correct / total` and `z = 1.96`: the middle is `(p + z*z / (2*total)) / (1 + z*z / total)`, and the distance to each end is `z * sqrt(p*(1-p) / total + z*z / (4*total*total)) / (1 + z*z / total)`.

```js starter
function wilson(correct, total) {
  const z = 1.96, p = correct / total;
  return [p, p];
}
```

```js solution
function wilson(correct, total) {
  const z = 1.96, p = correct / total;
  const scale = 1 + (z * z) / total;
  const middle = (p + (z * z) / (2 * total)) / scale;
  const reach = (z * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total))) / scale;
  return [middle - reach, middle + reach].map((v) => Number(v.toFixed(3)));
}
```

```js checks
wilson(5, 6) // => [0.436,0.97]
wilson(83, 100) // => [0.745,0.891]
```

# Learn more

- video | [LLM Evals: Common Mistakes](https://www.youtube.com/watch?v=GL0XhAj5LPE&t=1286s) | Hamel Husain | From 21:26: test sets with six examples, leakage and online checks.
- read | [Confidence intervals for proportions](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm) | NIST Engineering Statistics Handbook | The formula used in the exercise.
