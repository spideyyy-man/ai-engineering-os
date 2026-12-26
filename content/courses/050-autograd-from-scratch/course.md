---
title: Build a Tiny Autograd Engine
topic: Deep learning
level: Intermediate
description: Write the small engine behind every deep learning framework: expression graphs, backward passes and a training loop.
tags: Autograd, Backpropagation, Training
---

# Quiz

## What does an autograd engine record during the forward pass?

- [ ] Only the final loss
- [x] Which nodes each value was made from, and how
- [ ] The training data
- [ ] The learning rate

> It needs the operation, the inputs and their values to work out gradients on the way back.

## At a plus node, the output has gradient 4. What do its two inputs get?

- [ ] 2 each
- [ ] Their own values
- [ ] 0
- [x] 4 each

> Adding passes the gradient on unchanged to both inputs.

## e = a * b with a = 5, b = 2, and e has gradient 3. What is the gradient of a?

- [x] 6
- [ ] 15
- [ ] 3
- [ ] 10

> It is the gradient of e times the other input: 3 x 2 = 6.

## Why are gradients added instead of replaced?

- [ ] It is faster
- [ ] It keeps them positive
- [x] A value can be used in more than one place
- [ ] It saves memory

> Each use sends back its own share, and the total effect is the sum.

## How many parameters does one neuron with 10 inputs have?

- [ ] 10
- [x] 11
- [ ] 20
- [ ] 100

> Ten weights and one bias.

## What happens if you forget to zero the gradients?

- [ ] Training stops with an error
- [ ] The weights are deleted
- [x] Steps use the sum of old and new gradients
- [ ] The loss is always 0

> The backward pass adds to what is there, so old gradients stay and the steps grow.
