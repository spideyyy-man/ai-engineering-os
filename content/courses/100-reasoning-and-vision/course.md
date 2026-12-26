---
title: Reasoning and Vision Models
topic: Reasoning & vision
level: Intermediate
description: Know when thinking pays off, how a model reads an image, and how to choose between models.
tags: Reasoning, Images, Model choice
---

# Quiz

## When does a reasoning model help most?

- [ ] Looking up a phone number
- [x] A problem with several dependent steps
- [ ] Autocomplete
- [ ] Translating one word

> Each step builds on the last one. Short lookups gain nothing and only get slower and more expensive.

## Where does reinforcement learning for reasoning work best?

- [x] Where answers can be checked
- [ ] Where answers are a matter of taste
- [ ] Where no data exists
- [ ] Where answers are short

> The reward needs a reliable signal, such as a correct result or a passing test.

## What does the written reasoning of a model prove?

- [ ] That the answer is right
- [ ] How the model really decided
- [x] Nothing by itself
- [ ] That no hint was used

> The steps can leave out what influenced the answer, so check the result itself.

## An image is 320 x 160 pixels and each patch is 16 x 16. How many patches are there?

- [ ] 30
- [ ] 100
- [ ] 160
- [x] 200

> 320 / 16 = 20 and 160 / 16 = 10, and 20 x 10 = 200.

## What does the projector do in a vision language model?

- [ ] It shows the image on screen
- [x] It turns image vectors into the language model's space
- [ ] It removes noise
- [ ] It writes the caption

> The language model can only use vectors in its own space, so a small network translates them.

## What should decide between two models that meet your requirements?

- [ ] The number of parameters
- [ ] The release date
- [x] Results on examples of your task
- [ ] The size of the company

> Only your own examples show how a model does on your work. Then compare delay and cost.
