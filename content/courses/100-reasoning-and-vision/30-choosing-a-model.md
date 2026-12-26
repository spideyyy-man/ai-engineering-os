---
title: Choosing a model
minutes: 9
keywords: model selection compare benchmark leaderboard cost routing
---

There is no best model, only the best one for a task, a budget and a time limit. Choose in this order:

1. **Rule out**: what must be true? Languages, images, context length, where the data may be processed, and the licence for open models.
2. **Test**: run the remaining models on 50 to 100 examples of **your** task.
3. **Compare**: put quality, delay and cost next to each other.
4. **Take the cheapest that is good enough**, and write down why.

Public benchmarks help with the first selection. They cannot tell you how a model does on your documents, and some test questions may have been in its training data.

## Worked example

A wrong answer costs you 0.50 in manual work:

- **Small model**: 0.002 per call, 80% correct. Real cost: 0.002 + 0.20 x 0.50 = **0.102**.
- **Large model**: 0.020 per call, 95% correct. Real cost: 0.020 + 0.05 x 0.50 = **0.045**.

The large model costs ten times as much per call and is still less than half as expensive overall. If a mistake cost only 0.01, the small one would win: 0.004 against 0.0205.

You can also **route**: the small model answers first, and only failures caught by a check go to the large one.

## Common mistakes

- Choosing by the top of a leaderboard. Its tasks are not yours.
- Tuning the prompt for one model and then comparing it with others. Give each a fair try.
- Using a name that always points to the newest version. Fix the exact version, and test before you change it.

# Exercise

Write `bestModel(models, errorCost)`. Each model has a `name`, a `price` per call and an `accuracy` from 0 to 1. Return the name with the lowest real cost: the price plus the expected cost of errors.

```js starter
function bestModel(models, errorCost) {
}
```

```js solution
function bestModel(models, errorCost) {
  const cost = (m) => m.price + (1 - m.accuracy) * errorCost;
  return models.reduce((best, m) => (cost(m) < cost(best) ? m : best)).name;
}
```

```js checks
bestModel([{ name: "small", price: 0.002, accuracy: 0.8 }, { name: "large", price: 0.02, accuracy: 0.95 }], 0.5) // => "large"
bestModel([{ name: "small", price: 0.002, accuracy: 0.8 }, { name: "large", price: 0.02, accuracy: 0.95 }], 0.01) // => "small"
bestModel([{ name: "large", price: 0.02, accuracy: 0.95 }, { name: "small", price: 0.002, accuracy: 0.8 }], 0) // => "small"
bestModel([{ name: "only", price: 9, accuracy: 0 }], 9) // => "only"
```

# Learn more

- video | [How to Choose the Right LLM for Your Project](https://www.youtube.com/watch?v=n4NokjyAklg&t=919s) | Marina Wyss | From 15:19: a decision matrix. The models named change quickly.
- read | [Your AI Product Needs Evals](https://hamel.dev/blog/posts/evals/) | Hamel Husain | How to build the test set you need for a fair comparison.
