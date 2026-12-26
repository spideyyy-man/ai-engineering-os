---
title: Running Models Yourself
topic: Inference
level: Advanced
description: Work out what a model needs, serve many users at once, and make it smaller and faster.
tags: Inference, GPU, Quantisation
---

# Quiz

## A model has 7 billion parameters stored in 2 bytes each. How much memory do the weights need?

- [ ] 3.5 GB
- [ ] 7 GB
- [x] 14 GB
- [ ] 28 GB

> 7 billion x 2 bytes = 14 billion bytes, or 14 GB.

## What makes the KV cache grow?

- [x] Longer texts and more conversations
- [ ] A larger vocabulary
- [ ] More training data
- [ ] A lower temperature

> It stores a key and a value for every token of every running conversation.

## What mostly decides the time to first token?

- [ ] The length of the answer
- [x] The length of the prompt
- [ ] The number of quiz questions
- [ ] The output format

> The whole prompt has to be read before the first token can be written. Queues add to it.

## What does continuous batching do?

- [ ] It waits until a batch is full
- [ ] It sorts answers by length
- [ ] It repeats each request
- [x] It fills free places after every step

> A finished request leaves at once and a waiting one takes its place, so the hardware stays busy.

## What is lost in quantisation?

- [x] Some precision in the weights
- [ ] Half of the layers
- [ ] The tokenizer
- [ ] The context window

> Rounding moves each weight a little. The structure of the model stays the same.

## In speculative decoding, what happens to a wrong guess?

- [ ] It stays in the answer
- [ ] The request fails
- [x] The large model replaces it
- [ ] The small model is retrained

> The large model keeps the guesses before it, replaces the wrong one and drops the rest.
