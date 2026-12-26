---
title: Evaluations
minutes: 9
keywords: evals evaluate evaluating evaluation LLM grader benchmark
---

You change one sentence in a prompt to fix a complaint. The complaint is gone, and three other answers are now wrong. You find out a week later, from users.

Without **evals**, every prompt change is a guess. An eval is a test for a system whose output varies: a set of real inputs, and a way to grade each output.

## Three ways to grade

| Grader | Good for | Watch out for |
|---|---|---|
| **Code check**: exact match, valid JSON, contains the right ID | Anything with a clear right answer | Rejecting a good answer in another form, such as "May 10" for "10 May" |
| **Model grader**: a second model answers a narrow yes/no question | Open text: "Does the reply mention the refund limit?" | It can be wrong too, so compare it with human labels first |
| **Human review** | A sample, and new kinds of problems | Slow and expensive |

Use code where you can. It is fast, free and gives the same result each time. Many questions that seem to need judgement can be split into parts that code can check.

```check
A model writes product descriptions. You want to check that each one is under 80 words, names the product and sounds friendly. What do you use?
- [ ] One model grader that scores all three together
- [x] Code for the length and the name, a model grader for the tone
- [ ] Human review for all three, because it is open text
- [ ] Code for all three, with a long list of friendly words to look for
> Length and name have exact answers, so code is faster and never wrong about them. Only the tone needs judgement. One grader for everything would also hide which of the three failed.
```

## What to include

- Normal requests, in the proportions you see in production.
- Hard cases: long input, unclear questions, other languages.
- Requests the app should refuse or cannot answer.

Start with 20 to 50 cases. Before you have users, write them yourself. Later, take them from real use. Run the set on each change, and add every production failure to it.

## Worked example

You have 50 test cases. The old prompt passes 40 (80%) and the new one passes 42 (84%). Is the new one better?

Look only at the cases that **changed**. If the new prompt were no better, each change would be a coin toss: fixed or broken.

| Fixed | Broken | Chance of a result this good by luck |
|---|---|---|
| 5 | 3 | 36% |
| 2 | 0 | 25% |
| 9 | 1 | 1% |

The first two rows both give 42 of 50, and both can easily be luck. Only the last one, which would be 48 of 50, is convincing. So with a small gain, read the changed cases and add more like them before you decide.

```check
A new prompt fixes 6 cases and breaks 4, so the pass rate goes up by 2 of 100 cases. Two of the broken cases show other customers' data. What do you do?
- [ ] Release it, because more cases pass now than before
- [ ] Release it, because 6 to 4 is a clear win
- [x] Hold it back, because these two failures are severe
- [ ] Remove the two cases, because they are unusual
> A pass rate counts every failure as equal, and users do not. A data leak outweighs a few better answers. And 6 to 4 is also weak evidence that anything improved.
```

## Common mistakes

- Asking a model grader for a score from 1 to 10. "Does the answer name the right order? Yes or no" is easier to check.
- Tuning the prompt until it passes the same 50 cases. Keep some aside, as you would with a test set.
- Looking at the number and not at the outputs. Reading ten failures teaches more than the average.

## What the research shows

Zheng et al. (2023) found that a strong model agreed with human preferences in over **80%** of cases, about as often as people agree with each other. They also found biases: graders can favour the answer shown first, longer answers and their own style. If a grader compares two answers, run it twice with the order swapped, and check a sample by hand.

# Objectives

- choose a code check, a model grader or human review for a requirement
- put together a first test set of normal, hard and refused requests
- judge whether a gain between two prompts could be luck, from the cases that changed

# Exercise

Write `runEvals(app, cases)`. Each case is `{ input, check }`, where `check(output)` returns true or false. Return `{ passRate, failed }`: the share that passed, from 0 to 1, and a list of the inputs that failed, in order. An app that throws counts as a failure. There is always at least one case.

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

# Hints

- Find the failed cases first. The pass rate follows from how many there are.
- `filter` can keep the cases that fail. Inside it, `app(input)` may throw, so use `try` and `catch`.
- The pass rate is 1 minus failed divided by all. Turn the failed cases into inputs with `map`.

# Learn more

- video | [LLM Evals: Common Mistakes](https://www.youtube.com/watch?v=GL0XhAj5LPE&t=925s) | Hamel Husain | From 15:25: use binary labels, and look at your data.
- read | [Your AI Product Needs Evals](https://hamel.dev/blog/posts/evals/) | Hamel Husain | A case study with three levels of evaluation.
- read | [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685) | Zheng et al., 2023 | How well model graders agree with people.
