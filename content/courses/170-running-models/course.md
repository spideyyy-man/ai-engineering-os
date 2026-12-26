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
- [ ] The number of layers in the draft model
- [ ] The output format

> The whole prompt has to be read before the first token can be written. Queues add to it.

## In a static batch, one answer is far longer than the others. What does continuous batching change?

- [ ] It cuts the long answer short
- [ ] It runs the long answer on another GPU
- [ ] It waits until all answers have the same length
- [x] It gives the empty places to waiting requests

> A finished request leaves at once and a waiting one takes its place, so the hardware stays busy.

## You lower the number of prompt tokens the server may read in each step. What happens when a very long prompt arrives?

- [x] Other answers pause less, and its own first token comes later
- [ ] Other answers pause longer, and its own first token comes sooner
- [ ] The prompt is cut off, and nobody else notices
- [ ] Both delays get shorter, because each step is smaller

> Short steps let the other answers continue in between. The long prompt now needs more steps, and each step also spends time on the other answers.

## Every request has a different 50-token prompt and gets a 2,000-token answer. How much does a prefix cache help?

- [ ] A lot, because long answers fill the cache
- [ ] A lot, because it makes every new token faster
- [x] Hardly at all, because little prompt work can be shared
- [ ] It doubles the number of users who fit in memory

> A prefix cache skips the reading of a shared start. Here the prompts are short and different, and almost all the time goes into writing.

## A 4-bit model scores as well as the original on average. What should you check before you switch?

- [x] Your hardest cases, compared one by one
- [ ] Whether some layers were removed
- [ ] Whether the tokenizer still matches
- [ ] Whether the context window became shorter

> Rounding moves each weight a little, and an average can hide losses on hard cases. The layers, tokenizer and context window stay the same.

## In speculative decoding, what happens to a wrong guess?

- [ ] It stays in the answer
- [ ] The request fails
- [x] The large model replaces it
- [ ] The small model is retrained

> The large model keeps the guesses before it, replaces the wrong one and drops the rest.

## A server runs well at night but runs out of memory at noon. What is the most likely cause?

- [ ] The weights grow while the model runs
- [x] More conversations need more KV cache
- [ ] The prompts are written in more languages
- [ ] Quantisation is slower during the day

> The weights have a fixed size. The cache grows with every running conversation, so busy hours need the most memory.

## Speculative decoding speeds up your code assistant but not your story writer. Why?

- [ ] Stories need a larger vocabulary
- [ ] Code has no wrong tokens
- [x] The next tokens in code are easier to guess
- [ ] The large model is not used for code

> The gain depends on how many guesses are accepted. Code often repeats names and patterns, so a small model guesses it well.
