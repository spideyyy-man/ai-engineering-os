---
title: Fine-Tuning with LoRA
topic: Fine-tuning
level: Advanced
description: When to fine-tune, how LoRA works and how to prepare data that actually helps.
tags: LoRA, Training
---

# Quiz

## Which need suits fine-tuning best?

- [ ] Prices that change every week
- [x] A strict report style that prompts do not hold
- [ ] Answers that cite the page they come from
- [ ] Questions about a contract signed yesterday

> Fine-tuning teaches behaviour, such as style. Facts that change or need a source belong in the prompt, through retrieval.

## Training costs 100 dollars and saves half a cent per request. When does it pay off?

- [ ] After 200 requests
- [ ] After 2,000 requests
- [ ] After 5,000 requests
- [x] After 20,000 requests

> 100 dollars is 10,000 cents, and 10,000 / 0.5 = 20,000 requests.

## What does LoRA train?

- [x] Two thin matrices for each layer it adapts
- [ ] The weights of the last layer only
- [ ] All weights, with smaller steps
- [ ] A small second model that corrects the answers

> The original weights stay frozen. Only the two thin matrices, whose product corrects them, are trained.

## LoRA with rank 8 adapts a 1,000 x 1,000 matrix. How many numbers does it train?

- [x] 16,000
- [ ] 8,000
- [ ] 64,000
- [ ] 1,000,000

> The two thin matrices are 1,000 x 8 and 8 x 1,000, so 8,000 + 8,000 numbers.

## A model has 70 billion parameters. About how much memory do its frozen weights need with QLoRA?

- [ ] 4 GB
- [x] 35 GB
- [ ] 70 GB
- [ ] 140 GB

> 4 bits are half a byte, so 70 billion parameters take about 35 GB, plus working memory. At 16 bits it would be 140 GB.

## An adapter gives nonsense on your server, but it worked on the training machine. What do you check first?

- [ ] Whether the rank was too low
- [ ] Whether the learning rate was too high
- [ ] Whether there were enough examples
- [x] Whether both use exactly the same base model

> An adapter is a correction to one particular set of weights. On another base model it corrects the wrong thing. The other three would have shown up on the training machine too.

## What is the right baseline for a fine-tuned model?

- [x] The base model with a good prompt
- [ ] The base model without any prompt
- [ ] The loss at the start of training
- [ ] The previous fine-tuned model

> If a good prompt does as well, the fine-tuned model is not worth maintaining. A base model without a prompt is too easy to beat.

## Reworded copies of training examples end up in the test set. What happens to the score?

- [ ] It drops, because the wording differs
- [x] It looks better than it should
- [ ] It stays honest, because no copy is exact
- [ ] It varies more from run to run

> The model has already seen those answers in other words, so the score does not show how it does on new examples.
