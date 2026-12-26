---
title: How LLMs Are Trained
topic: LLM training
level: Intermediate
description: The three stages between raw web pages and a helpful assistant: pretraining, examples and rewards.
tags: Pretraining, SFT, RLHF
---

# Quiz

## What does a model learn to do in pretraining?

- [ ] Answer politely
- [x] Predict the next token
- [ ] Rank answers
- [ ] Call tools

> The text itself provides the right answer for every position, so no labels are needed.

## You ask a base model a question and it replies with more questions. Why?

- [x] It continues text as a web page might
- [ ] Its temperature is 0
- [ ] It was trained with RLHF
- [ ] Its context is full

> A base model imitates documents. It becomes an assistant only after training on conversations.

## What changes between pretraining and supervised fine-tuning?

- [ ] The network
- [ ] The loss formula
- [ ] The tokenizer's alphabet
- [x] The data

> It is the same next-token training, now on conversations with good answers.

## Why does a chat template matter?

- [ ] It shortens the prompt
- [ ] It hides the system prompt
- [x] It marks who is speaking, in the form the model was trained on
- [ ] It translates the message

> The model sees one sequence of tokens. A wrong template gives input unlike anything it saw in training.

## Why does RLHF use a reward model?

- [x] People cannot judge enough answers
- [ ] People always disagree
- [ ] It writes better poems
- [ ] It removes the need for people

> Training needs far more judgements than people can give, so a network learns to predict them from a few thousand rankings.

## Scores from the reward model keep rising, but the answers turn into nonsense. What happened?

- [ ] The learning rate was zero
- [ ] The tokenizer broke
- [ ] The model forgot how to count
- [x] Reward hacking

> The language model found texts that fool the reward model. Stop earlier, and check samples with people.
