---
title: Neural Networks from Scratch
topic: Deep learning
level: Beginner
description: Layers, activations, backpropagation and the tricks that keep training stable.
tags: Backprop, Optimisation
---

# Quiz

## Why do networks need non-linear activations?

- [ ] They keep the weights between 0 and 1
- [x] Stacked linear layers collapse into one
- [ ] They make the backward pass unnecessary
- [ ] They reduce the number of parameters

> Multiplying by two matrices in a row is the same as multiplying by one, so depth would add nothing.

## A dense layer has 10 inputs, 5 outputs and biases. How many parameters does it have?

- [ ] 15
- [ ] 50
- [x] 55
- [ ] 60

> There are 10 x 5 = 50 weights and one bias for each of the 5 outputs. Inputs have no bias of their own.

## A model must output one probability: "is this email spam?" What fits on the last layer?

- [x] Sigmoid
- [ ] ReLU
- [ ] GELU
- [ ] No activation, with the output read as a probability

> Sigmoid maps any number to a value between 0 and 1. ReLU and GELU can go far above 1, and so can a raw score.

## loss = (w·x − y)², with w=1, x=2, y=1. What is the gradient for w?

- [ ] 1
- [ ] 2
- [x] 4
- [ ] 8

> The error is 1·2 − 1 = 1, and the gradient is 2 · error · x = 2 · 1 · 2 = 4. If you got 2, you left out the factor x.

## A value is used in two places in the network. What is its gradient?

- [ ] The larger of the two
- [x] The sum of both
- [ ] The average of both
- [ ] The one computed last

> Changing the value changes the loss through both paths, so their effects add up.

## Why does training need more memory than running the finished model?

- [ ] The weights are stored with more layers during training
- [ ] The training data must fit in the graphics card
- [ ] The loss is stored for every example ever seen
- [x] Values from the forward pass are kept for the backward pass

> Local derivatives often depend on those values. When you only run the model, each layer's values can be thrown away once the next layer has used them.

## What does clipping by length do to a gradient that is too long?

- [ ] It sets the largest numbers in it to the limit
- [ ] It replaces it with the gradient of the last step
- [x] It makes it shorter and keeps its direction
- [ ] It skips the update for this step

> All numbers are multiplied by the same factor. Limiting single numbers would turn the step in another direction.

## Why do residual connections help deep networks?

- [ ] They cut the number of layers in half
- [x] The gradient can pass a layer even if that layer's own derivative is near 0
- [ ] They keep every gradient at a length of exactly 1
- [ ] They stop the model from memorising the training data

> The derivative of x + f(x) is 1 + f'(x), so the 1 gives the gradient a direct path back.
