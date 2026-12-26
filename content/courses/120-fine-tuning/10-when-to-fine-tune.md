---
title: When to fine-tune
minutes: 8
keywords: fine-tuning finetuning distillation prompting vs RAG break-even
---

Your assistant gives wrong opening hours, so someone suggests training it on the company handbook. Weeks later, the tuned model speaks fluently about the company and still gets the hours wrong. Fine-tuning was the wrong tool, and it was the most expensive one.

**Fine-tuning** continues the training of an existing model on your own examples, so its weights change. Try prompting first, then retrieval, then fine-tuning. Each step costs more to build and maintain.

| Problem | First thing to try |
|---|---|
| It misunderstands the task | a clearer prompt with examples |
| It lacks facts, or the facts change | retrieval: put the text in the prompt |
| It knows what to do but the style or format keeps slipping | examples in the prompt, then fine-tuning |
| A narrow task works well with a large model but costs too much | fine-tuning a small model on that task |
| It cannot do the task at all, even with a good prompt | a stronger model |

Fine-tuning is good at teaching **behaviour**. It is a poor way to add **facts** that change, because every update needs another training run and you cannot cite a source.

Teaching a small model to match a larger one on one job is called **distillation**. The large model writes the examples, people check them, and the small model learns from them. Read the terms of the large model first: some providers forbid certain uses of its answers.

```check
A help desk bot must follow a refund policy that changes every month, and reply in a fixed, friendly format. What do you build first?
- [ ] A model fine-tuned on the policy, trained again each month
- [ ] A model fine-tuned on old replies, which contain both policy and tone
- [ ] A larger model, because it will know the policy
- [x] Retrieval for the policy, and format rules with examples in the prompt
> The policy is a changing fact, so it belongs in the prompt. The format may work with a few examples. If it still slips after that, fine-tune for the format alone. Old replies would teach the model last year's policy.
```

## Worked example

A long prompt with examples costs 0.40 cents per request. A fine-tuned small model costs 0.10 cents and gives the same quality, and training it costs 60 dollars.

- The saving is 0.30 cents per request.
- 60 dollars is 6,000 cents, so it pays off after 20,000 requests.
- At 500 requests a day, that takes 40 days.

Add the hours for collecting and checking data. They often cost far more than the training run. Also compare with the cheaper fix: many providers charge less for a long prompt that repeats, which is called **prompt caching**.

```check
Your task changes every 30 days, and each change needs a new training run for 60 dollars. You have 500 requests a day. What is the result?
- [ ] You save 45 dollars in every period
- [x] You lose 15 dollars in every period
- [ ] You save 15 dollars in every period
- [ ] You break even in every period
> 30 days x 500 requests x 0.30 cents is 4,500 cents, or 45 dollars saved. Training costs 60, so each period ends 15 dollars worse than the long prompt.
```

## What you take on

A tuned model is something you own and maintain. Before you start, you need:

- an evaluation set, with the score of the best prompt you could write
- a few hundred checked examples
- a place to run the model, and a plan for the day its base model is retired

The last point is real. OpenAI, for example, [wound down its self-serve fine-tuning](https://developers.openai.com/api/docs/deprecations) during 2026, and tuned models there stop when their base model does. With an open model, you keep the weights and can run them yourself.

## Common mistakes

- Fine-tuning before you have an evaluation set. You cannot tell whether it helped.
- Expecting it to stop invented facts. Training a model on facts it does not know can even make it more willing to guess.
- Forgetting the upkeep: data, training runs and tests again for each new base model.

## What the research shows

Gekhman et al. (2024) fine-tuned models on a mix of familiar and new facts. The new facts were learned more slowly than the familiar ones. Once they had been learned, the models **invented more** in other answers. This supports using retrieval for new knowledge.

# Objectives

- choose between a better prompt, retrieval, fine-tuning and another model for a given failure
- compute after how many requests a fine-tuned model pays off
- list what must be ready before a first training run

# Exercise

Write `breakEven(trainingCost, promptCost, tunedCost)`. Fine-tuning costs `trainingCost` once, then `tunedCost` per request instead of `promptCost`. All three use the same unit. Return the smallest whole number of requests at which the total cost is no higher than with prompting. Return `null` if a tuned request is not cheaper, because then it never pays off.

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

# Hints

- What do you save on each single request? Everything else follows from that number.
- If the saving is 0 or negative, no number of requests is enough, so return `null` before you divide.
- Divide the training cost by the saving and round up. After 33 requests in the second check you have saved 99, which is not yet 100.

# Learn more

- video | [Prompt Engineering, RAG, and Fine-tuning](https://www.youtube.com/watch?v=YVWxbHJakgg&t=383s) | Mark Hennings | From 6:23: what fine-tuning does, and common misconceptions.
- read | [Does Fine-Tuning LLMs on New Knowledge Encourage Hallucinations?](https://arxiv.org/abs/2405.05904) | Gekhman et al., 2024 | A controlled test of teaching new facts.
