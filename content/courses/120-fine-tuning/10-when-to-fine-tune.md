---
title: When to fine-tune
minutes: 8
keywords: fine-tuning finetuning
---

Try prompting first, then retrieval, then **fine-tuning**. Each step costs more to build and maintain.

Fine-tuning is good at teaching **behaviour**: a tone, a format, a narrow classification task, or making a small model match a larger one on one job. It is a poor way to add **facts** that change, because every update needs another training run and you cannot cite a source. Use retrieval for facts.

## Worked example

A long prompt with examples costs 0.40 cents per request. A fine-tuned small model costs 0.10 cents and gives the same quality, and training it costs 60 dollars.

- The saving is 0.30 cents per request.
- 60 dollars is 6,000 cents, so it pays off after 20,000 requests.

At 500 requests a day that takes 40 days. If your prompt or data changes every month, you would have to train again before you break even.

## Common mistakes

- Fine-tuning before you have an evaluation set. You cannot tell whether it helped.
- Expecting it to stop invented facts. Training a model on facts it does not know can even make it more willing to guess.
- Forgetting the upkeep: data, training runs and tests again for each new base model.

## What the research shows

Gekhman et al. (2024) fine-tuned models on facts they did not know. They learned these more slowly than familiar facts, and once they had learned them, they **invented more** in other answers. This supports using retrieval for new knowledge.

# Exercise

Write `breakEven(trainingCost, promptCost, tunedCost)`. Fine-tuning costs `trainingCost` once, then `tunedCost` per request instead of `promptCost`. Return the smallest whole number of requests at which the total cost is no higher than prompting, or `null` if it never pays off.

```js starter
function breakEven(trainingCost, promptCost, tunedCost) {
}
```

```js solution
function breakEven(trainingCost, promptCost, tunedCost) {
  const saving = promptCost - tunedCost;
  return saving > 0 ? Math.ceil(trainingCost / saving) : null;
}
```

```js checks
breakEven(100, 3, 1) // => 50
breakEven(100, 4, 1) // => 34
breakEven(100, 1, 1) // => null
breakEven(100, 1, 2) // => null
```

# Learn more

- video | [Prompt Engineering, RAG, and Fine-tuning](https://www.youtube.com/watch?v=YVWxbHJakgg&t=383s) | Mark Hennings | From 6:23: what fine-tuning does, and common misconceptions.
- read | [Does Fine-Tuning LLMs on New Knowledge Encourage Hallucinations?](https://arxiv.org/abs/2405.05904) | Gekhman et al., 2024 | A controlled test of teaching new facts.
