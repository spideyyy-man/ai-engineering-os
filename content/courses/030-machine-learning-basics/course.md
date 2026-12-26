---
title: Machine Learning Basics
topic: ML basics
level: Beginner
description: Loss, gradient descent and how to tell whether a model has really learned.
tags: Loss, Evaluation
---

# Quiz

## Cross-entropy loss is highest when the model is…

- [ ] Unsure between all classes
- [ ] Confident and right
- [x] Confident and wrong
- [ ] Unsure between two classes

> The loss is -log(p) of the right class, which becomes very large when p is close to 0.

## The model gives the right class a probability of 0.9. What is the cross-entropy loss?

- [x] About 0.11
- [ ] About 0.9
- [ ] About 2.3
- [ ] About 0.1, because it is 1 - 0.9

> The loss is -log(0.9), about 0.105. It is close to 1 - 0.9 here only because p is near 1. For p = 0.1, the loss is 2.3, not 0.9.

## You predict delivery times in minutes. Which loss fits?

- [ ] Cross-entropy over the days of the week
- [x] Mean squared error
- [ ] Accuracy
- [ ] Softmax

> A time is a quantity, so measure how far off you are. Accuracy is hard to train on, and softmax is a step that makes probabilities, not a loss.

## The loss grows with every step. What should you try first?

- [ ] A larger model
- [ ] More epochs
- [x] A lower learning rate
- [ ] A smaller batch

> Steps that are too long jump past the minimum and land further away each time. A smaller batch would only add noise.

## You have 50,000 examples and a batch size of 200. How many steps are in 2 epochs?

- [ ] 250
- [x] 500
- [ ] 100,000
- [ ] 400

> One epoch is 50,000 / 200 = 250 steps, so two epochs are 500.

## Training loss falls while validation loss rises. What is happening?

- [ ] Underfitting: the model is too small
- [x] Overfitting: the model memorises
- [ ] The learning rate is too low
- [ ] The validation set is too large

> The model keeps improving on data it has seen and gets worse on data it has not.

## You tried 30 settings and kept the one with the best test score. What is wrong with that score?

- [x] It is too high, because the winner was partly lucky
- [ ] It is too low, because the test set was used too often
- [ ] It is fine, because the weights never saw the test set
- [ ] It is fine, as long as the test set was large

> Choosing by the test score turns it into a validation set. A large test set makes the effect smaller, but only untouched data gives an honest score.

## A model will be used on next month's data. How should you split?

- [ ] At random, so that both sets look alike
- [ ] With the oldest data in the test set
- [ ] By size, with the longest records in the test set
- [x] With the newest data in the test set

> Testing on the newest data copies the real situation: learn from the past, predict the future.

## A disease affects 1 person in 100. A test that always says "healthy" is 99% accurate. What is its recall?

- [x] 0%
- [ ] 1%
- [ ] 50%
- [ ] 99%

> Recall asks how many of the sick people were found, and this test finds none. Accuracy looks good only because nearly everyone is healthy.

## A model picks out X-rays for a doctor to check. A missed tumour is far worse than an extra check. How do you set the threshold?

- [ ] High, so that nearly every flagged X-ray shows a tumour
- [ ] At 0.5, because that treats both errors fairly
- [x] Low, so that recall is high, and accept more false alarms
- [ ] Where the accuracy on the test set is highest

> A lower threshold misses fewer tumours and sends more healthy X-rays to the doctor, which is the cheaper error here. The test set is never the place to choose a setting.
