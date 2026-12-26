---
title: How LLMs Are Trained
topic: LLM training
level: Intermediate
description: The three stages between raw web pages and a helpful assistant: pretraining, examples and rewards.
tags: Pretraining, SFT, RLHF
---

# Quiz

## Nobody labels the pages used in pretraining. Where do the right answers come from?

- [ ] A second model grades each prediction
- [x] The next token in the text is the answer
- [ ] People rank the predictions afterwards
- [ ] The tokenizer stores them with each word

> Every position in a text comes with its own answer: the token that follows. That is why trillions of tokens can be used without labelling.

## You ask a base model a question and it replies with more questions. Why?

- [x] It continues the text as a web page might
- [ ] Its temperature is set to 0
- [ ] It was trained too long with RLHF
- [ ] The question does not fit in its context

> A base model imitates documents. It becomes an assistant only after training on conversations.

## A run takes 3 weeks. How long would twice the parameters and twice the tokens take on the same GPUs?

- [ ] 3 weeks
- [ ] 6 weeks
- [ ] 9 weeks
- [x] 12 weeks

> The work is about 6 x parameters x tokens, so doubling both makes it four times as large.

## What changes between pretraining and supervised fine-tuning?

- [ ] The network gets extra layers for dialogue
- [ ] The loss compares whole answers instead of tokens
- [ ] The model stops predicting the next token
- [x] The data becomes conversations with good answers

> It is the same next-token training on the same network. New data is enough to change the behaviour.

## A chat model gives vague, odd answers on your server but works well elsewhere. There is no error. What do you check first?

- [ ] Whether it was trained on enough web pages
- [x] Whether the prompt uses the model's own chat template
- [ ] Whether the reward model was too small
- [ ] Whether the user's questions are too short

> A wrong template gives input unlike anything the model saw in training. It still produces text, so nothing fails visibly.

## Why does RLHF use a reward model?

- [x] Training needs more judgements than people can give
- [ ] People disagree too often for their rankings to be used
- [ ] It writes the good answers that the model then copies
- [ ] It checks facts that people cannot check

> The reward model learns from a few thousand human rankings and then scores all the other answers. It copies people's taste, including their mistakes.

## Scores from the reward model keep rising, but the answers turn into nonsense. What happened?

- [ ] The learning rate fell to zero
- [ ] The model ran out of training data
- [x] The model found text that fools the reward model
- [ ] The reward model began to learn from the answers

> This is reward hacking. Stop earlier, and have people read samples while training runs.

## You want a model to solve programming tasks better, and you have thousands of tasks with tests. Which method fits best?

- [ ] RLHF, because people should rank the code
- [ ] More pretraining on web pages
- [ ] DPO, because it needs no data
- [x] RL that rewards passing the tests

> The tests give an automatic score, so no one has to rank anything. Keep some tests hidden, so the model cannot learn to pass only the ones it sees.
