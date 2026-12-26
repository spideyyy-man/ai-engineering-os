---
title: Preparing the dataset
minutes: 10
---

Quality beats quantity. A few hundred careful examples often do more than thousands of noisy ones.

- Use the exact format the model will see in production.
- Remove duplicates and contradictory answers.
- Cover the hard cases, including when to refuse.
- Hold out an evaluation set **before** you start, with no overlap.

Always compare against the base model with a good prompt. If fine-tuning does not beat that, you have saved yourself a model to maintain.

## Worked example

A training example for a support model, as one line of a JSONL file, shown here over several lines:

```json
{
  "messages": [
    { "role": "user", "content": "Where is order 104512?" },
    { "role": "assistant", "content": "It left our warehouse on 3 May. Most orders arrive within 5 days." }
  ]
}
```

The model learns everything in the answer, including tone and length. If half of your answers start with "Great question!", so will the model.

## A quick review

Read 50 random examples yourself before training. For each one, ask whether you would be happy if the model wrote exactly this.

## Common mistakes

- Near-duplicates between training and evaluation. The score looks great and means little.
- Generating all the data with one model and never checking it. You train on its mistakes too.
- Leaving personal data in. A model can repeat what it was trained on.

## What the research shows

Zhou et al. (2023) fine-tuned a 65-billion-parameter model on only **1,000 carefully chosen** examples. In a study with human judges, its answers were as good as or better than GPT-4's in 43% of cases. Careful selection can matter more than quantity.

# Exercise

Write `cleanSplit(train, evaluation)`. Return `train` without duplicates and without any text that is also in `evaluation`. Ignore case and spaces at the ends when comparing, but return the original text.

```js starter
function cleanSplit(train, evaluation) {
  return train;
}
```

```js solution
function cleanSplit(train, evaluation) {
  const key = (text) => text.trim().toLowerCase();
  const seen = new Set(evaluation.map(key));
  return train.filter((text) => {
    if (seen.has(key(text))) return false;
    seen.add(key(text));
    return true;
  });
}
```

```js checks
cleanSplit(["Hi", "hi ", "Bye"], []) // => ["Hi","Bye"]
cleanSplit(["Refund me", "Track order"], ["refund me"]) // => ["Track order"]
cleanSplit([], ["x"]) // => []
```

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=3666s) | Andrej Karpathy | From 1:01:06: what conversation training data looks like.
- read | [LIMA: Less Is More for Alignment](https://arxiv.org/abs/2305.11206) | Zhou et al., 2023 | What 1,000 careful examples can do.
