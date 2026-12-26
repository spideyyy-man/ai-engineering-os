---
title: Neural Networks from Scratch
topic: Deep learning
level: Beginner
description: Layers, activations, backpropagation and the tricks that keep training stable.
tags: Backprop, Optimisation
---

# Quiz

## Why do networks need non-linear activations?

- [ ] They save memory
- [x] Stacked linear layers collapse into one
- [ ] They remove the need for a loss
- [ ] They speed up data loading

> Multiplying by two matrices in a row is the same as multiplying by one, so depth would add nothing.

## loss = (w·x − y)², with w=1, x=2, y=1. What is the gradient for w?

- [ ] 1
- [ ] 2
- [x] 4
- [ ] 8

> The error is 1·2 − 1 = 1, and the gradient is 2 · error · x = 2 · 1 · 2 = 4.

## What does gradient clipping do?

- [ ] Deletes small gradients
- [x] Limits the gradient's length
- [ ] Freezes early layers
- [ ] Raises the learning rate

> It scales a gradient that is too long down to the limit and keeps its direction.

## A dense layer has 10 inputs, 5 outputs and biases. How many parameters does it have?

- [ ] 15
- [ ] 50
- [x] 55
- [ ] 105

> There are 10 x 5 = 50 weights and one bias for each of the 5 outputs.

## A value is used in two places in the network. What is its gradient?

- [ ] The larger of the two
- [x] The sum of both
- [ ] The average of both
- [ ] Only the last one

> Changing the value changes the loss through both paths, so their effects add up.

## Why do residual connections help deep networks?

- [ ] They remove the need for data
- [ ] They halve the parameters
- [ ] They replace the loss
- [x] The gradient can skip past a layer

> The derivative of x + f(x) is 1 + f'(x), so the gradient passes through even when f'(x) is close to 0.
