---
title: Reasoning and Vision Models
topic: Reasoning & vision
level: Intermediate
description: Know when thinking pays off, how a model reads an image, and how to choose between models.
tags: Reasoning, Images, Model choice
---

# Quiz

## For which task is extra thinking most likely to pay off?

- [ ] Finding a phone number in a short text
- [x] Planning a rota that has to satisfy six rules
- [ ] Naming the capital of a country
- [ ] Translating a single sentence

> The rules affect each other, so each step builds on the last. The other tasks need one step, and thinking only makes them slower and more expensive.

## Where does reinforcement learning for reasoning work best?

- [x] Where a program can check the answer
- [ ] Where good answers are a matter of taste
- [ ] Where people have written out the reasoning
- [ ] Where the answers are very short

> The reward needs a reliable signal, such as a correct result or a passing test.

## A model's written steps look flawless and end in a surprising result. What do they prove?

- [x] Nothing by themselves, so check the result
- [ ] That the model used exactly these steps
- [ ] That the result is right
- [ ] That the prompt contained no misleading hint

> The steps can leave out what influenced the answer, and a convincing text can lead to a wrong result.

## An image is 320 x 160 pixels and each patch is 16 x 16. How many patches are there?

- [ ] 30
- [ ] 100
- [ ] 160
- [x] 200

> 320 / 16 = 20 and 160 / 16 = 10, and 20 x 10 = 200.

## You halve the width and the height of a photo. What happens to its number of tokens?

- [ ] It stays the same
- [ ] It falls to about a half
- [x] It falls to about a quarter
- [ ] It falls to about an eighth

> Tokens follow the area. Half the width times half the height is a quarter of the area.

## What does the projector do in a vision language model?

- [ ] It cuts the image into patches of equal size
- [x] It turns image vectors into the language model's space
- [ ] It writes a caption that the language model reads
- [ ] It enlarges small images before they are encoded

> The language model can only use vectors in its own space, so a small network translates them. No text is written in between.

## What should decide between two models that meet your requirements?

- [ ] Their places on a public leaderboard
- [ ] Their numbers of parameters
- [x] Results, delay and cost on examples of your task
- [ ] The price per million tokens

> Only your own examples show how a model does on your work. The price per token says little until you know how many tokens a task takes and how often the answer is wrong.

## A model costs 0.01 per call and is right in 90% of cases. An error costs 2 dollars. What is the real cost per call?

- [ ] 0.01
- [ ] 0.11
- [x] 0.21
- [ ] 1.81

> 0.01 + 0.10 x 2 = 0.21. Nearly all of it comes from errors, so a more accurate model may be cheaper even at a much higher price.
