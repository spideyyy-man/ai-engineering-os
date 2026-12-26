---
title: Fine-Tuning with LoRA
topic: Fine-tuning
level: Advanced
description: When to fine-tune, how LoRA works and how to prepare data that actually helps.
tags: LoRA, Training
---

# Quiz

## Which need suits fine-tuning best?

- [ ] Facts that change weekly
- [x] A consistent output style
- [ ] Citing sources
- [ ] Searching documents

> Fine-tuning teaches behaviour, such as style. Facts that change belong in retrieval.

## What does LoRA train?

- [ ] All weights
- [ ] Only the tokenizer
- [x] Two small matrices per layer it adapts
- [ ] The embedding index

> The original weights stay frozen. Only the two thin matrices, whose product corrects them, are trained.

## What is the right baseline for a fine-tuned model?

- [x] The base model with a good prompt
- [ ] A random model
- [ ] The training loss
- [ ] The largest model available

> If a good prompt does as well, the fine-tuned model is not worth maintaining.

## LoRA with rank 8 adapts a 1,000 x 1,000 matrix. How many numbers does it train?

- [x] 16,000
- [ ] 8,000
- [ ] 64,000
- [ ] 1,000,000

> The two thin matrices are 1,000 x 8 and 8 x 1,000, so 8,000 + 8,000 numbers.

## Training costs 100 dollars and saves half a cent per request. When does it pay off?

- [ ] After 200 requests
- [ ] After 2,000 requests
- [ ] After 5,000 requests
- [x] After 20,000 requests

> 100 dollars is 10,000 cents, and 10,000 / 0.5 = 20,000 requests.

## Copies of training examples end up in the test set. What happens to the score?

- [ ] It drops
- [x] It looks better than it should
- [ ] It stays honest
- [ ] It cannot be computed

> The model has already seen those answers, so the score does not show how it does on new examples.
