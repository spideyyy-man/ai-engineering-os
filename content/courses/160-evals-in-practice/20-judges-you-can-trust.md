---
title: Judges you can trust
minutes: 13
keywords: LLM as judge grader agreement true positive rate binary
---

Some failures can be checked with code. For others, such as tone, you can ask a model to be the **judge**. A judge is one more model that can be wrong, so test it before you rely on it.

## Writing the judge

- **One judge for each failure type.** "Is this correct?" is too much to ask at once. "Does the reply offer to pass the user to a person?" can be checked.
- **Pass or fail, not 1 to 5.** Nobody knows exactly what a 3 means, so scores drift. In the end you must decide "good enough or not" anyway.
- **Show examples.** Two or three real passes and fails from your own labels tell the judge where your line is.

## Testing the judge

Label some traces by hand, run the judge on them, and compare. Do not use only the overall agreement. Use two numbers:

- Of the traces that **you passed**, how many did the judge pass?
- Of the traces that **you failed**, how many did the judge fail?

## Worked example

You label 100 traces: 80 pass and 20 fail.

A lazy judge that passes everything agrees with you **80%** of the time. It also finds **none** of the 20 failures, so it is useless.

A better judge passes 72 of your 80 passes and fails 17 of your 20 fails:

- on passes: 72 / 80 = **90%**
- on fails: 17 / 20 = **85%**

## Correcting the result

This judge makes known mistakes, so you can allow for them. Say it passes 75% of new traces. The formula is:

`true rate = (judge rate + fail accuracy - 1) / (pass accuracy + fail accuracy - 1)`

Here that is `(0.75 + 0.85 - 1) / (0.90 + 0.85 - 1) = 0.60 / 0.75 = 0.80`. The real pass rate is nearer to 80%.

This works only if the new traces are similar to the ones you labelled, and it is less exact when you have few labels.

## Common mistakes

- Putting the test traces into the judge's prompt as examples. The judge then looks better than it is.
- Testing the judge once. Test it again when you change its prompt or its model.

## What the research shows

Shankar et al. (2024) watched people build graders and saw **criteria drift**: people need rules to grade outputs, but grading outputs is what helps them find the rules. So expect to change your definition of "good" after the first round, and then label the early examples again.

# Exercise

`human` and `judge` hold `true` for pass and `false` for fail, for the same traces. Write `agreement(human, judge)`. It returns two numbers: the share of your passes that the judge passed, and the share of your fails that the judge failed.

```js starter
function agreement(human, judge) {
  const share = (label) => 0;
  return [share(true), share(false)];
}
```

```js solution
function agreement(human, judge) {
  const share = (label) => {
    const picked = judge.filter((_, i) => human[i] === label);
    return picked.filter((v) => v === label).length / picked.length;
  };
  return [share(true), share(false)];
}
```

```js checks
agreement([true, true, true, true, false], [true, true, true, true, true]) // => [1,0]
agreement([true, true, true, true, false, false], [true, true, true, false, false, true]) // => [0.75,0.5]
agreement([false, true], [false, true]) // => [1,1]
```

# Learn more

- video | [LLM Evals: Common Mistakes](https://www.youtube.com/watch?v=GL0XhAj5LPE&t=734s) | Hamel Husain | From 12:14: one judge for each failure, and pass or fail instead of a scale.
- read | [Who Validates the Validators?](https://arxiv.org/abs/2404.12272) | Shankar et al., 2024 | A study of people building graders, and of how their criteria change.
