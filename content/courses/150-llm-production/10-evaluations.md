---
title: Evaluations
minutes: 11
keywords: evals evaluate evaluating evaluation LLM grader benchmark
---

Without **evals**, every prompt change is a guess. Build a set of real inputs with a way to grade each output:

- **Code checks** where possible: exact match, valid JSON, contains the right ID.
- **Model graders** for open-ended text, with a narrow yes/no question. Compare them with human labels before trusting them.
- **Human review** for a sample.

Run the set on each change, and add every production failure to it.

## Worked example

You have 50 test cases. The old prompt passes 40 (80%) and the new one passes 42 (84%). Is the new one better?

Look at the cases that changed. If the new prompt fixed 5 and broke 3, that is weak evidence, because a few cases can go either way by chance. If it fixed 2 and broke none, it is a small but cleaner gain. Either way, read the changed cases and add more like them.

## What to include

- Normal requests, in the proportions you see in production.
- Hard cases: long input, unclear questions, other languages.
- Requests the app should refuse or cannot answer.

## Common mistakes

- Asking a model grader for a score from 1 to 10. "Does the answer name the right order? Yes or no" is easier to check.
- Tuning the prompt until it passes the same 50 cases. Keep some aside, as you would with a test set.

## What the research shows

Zheng et al. (2023) found that a strong model agreed with human preferences in over **80%** of cases, about as often as people agree with each other. They also found biases: graders can favour the answer shown first, longer answers and their own style. Swap the order of the answers, and check a sample by hand.

# Exercise

Write `runEvals(app, cases)`. Each case is `{ input, check }`, where `check(output)` returns true or false. Return `{ passRate, failed }`: the share that passed and the inputs that failed. An app that throws counts as a failure.

```js starter
function runEvals(app, cases) {
}
```

```js solution
function runEvals(app, cases) {
  const failed = cases
    .filter(({ input, check }) => {
      try {
        return !check(app(input));
      } catch {
        return true;
      }
    })
    .map(({ input }) => input);
  return { passRate: 1 - failed.length / cases.length, failed };
}
```

```js checks
runEvals((x) => x.toUpperCase(), [{ input: "a", check: (o) => o === "A" }, { input: "b", check: (o) => o === "b" }]) // => {"passRate":0.5,"failed":["b"]}
runEvals((x) => x + 1, [{ input: 1, check: (o) => o === 2 }]) // => {"passRate":1,"failed":[]}
runEvals(() => { throw new Error(); }, [{ input: 1, check: () => true }]) // => {"passRate":0,"failed":[1]}
```

# Learn more

- video | [LLM Evals: Common Mistakes](https://www.youtube.com/watch?v=GL0XhAj5LPE&t=925s) | Hamel Husain | From 15:25: use binary labels, and look at your data.
- read | [Your AI Product Needs Evals](https://hamel.dev/blog/posts/evals/) | Hamel Husain | A case study with three levels of evaluation.
- read | [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685) | Zheng et al., 2023 | How well model graders agree with people.
