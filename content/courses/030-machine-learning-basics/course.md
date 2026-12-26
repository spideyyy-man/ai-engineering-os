---
title: Machine Learning Basics
topic: ML basics
level: Beginner
description: Loss, gradient descent and how to tell whether a model has really learned.
tags: Loss, Evaluation
---

# Quiz

## Cross-entropy loss is highest when the model is…

- [ ] Unsure
- [ ] Confident and right
- [x] Confident and wrong
- [ ] Trained with small batches

> The loss is -log(p) of the right class, which becomes very large when p is close to 0.

## Training loss falls while validation loss rises. What is happening?

- [ ] Underfitting
- [x] Overfitting
- [ ] The learning rate is zero
- [ ] The test set leaked

> The model keeps improving on data it has seen and gets worse on data it has not.

## What should the test set be used for?

- [ ] Choosing the learning rate
- [ ] Early stopping
- [x] One final honest score
- [ ] Extra training data

> Each time you make a choice based on the test set, its score becomes less honest.

## The loss grows with every step. What should you try first?

- [ ] A larger model
- [ ] More epochs
- [x] A lower learning rate
- [ ] A bigger test set

> Steps that are too long jump past the minimum and land further away each time.

## A model will be used on next month's data. How should you split?

- [ ] At random
- [x] Put the newest data in the test set
- [ ] Put the oldest data in the test set
- [ ] Skip the test set

> Testing on the newest data copies the real situation: learn from the past, predict the future.

## The model gives the right class a probability of 0.9. What is the cross-entropy loss?

- [x] About 0.11
- [ ] 0.9
- [ ] About 2.3
- [ ] 0

> The loss is -log(0.9), about 0.11. A loss of 2.3 would mean a probability of only 0.1.
