---
title: Build a Tiny Autograd Engine
topic: Deep learning
level: Intermediate
description: Write the small engine behind every deep learning framework: expression graphs, backward passes and a training loop.
tags: Autograd, Backpropagation, Training
---

# Quiz

## What does an autograd engine record during the forward pass?

- [ ] Only the final loss and the weights
- [x] Which nodes each value was made from, and how
- [ ] The derivative formula of the whole network
- [ ] The gradient of each node, from input to output

> It needs the operation, the inputs and their values to work out gradients on the way back. No formula for the whole network is ever written.

## Your model takes a different branch of an if statement for long texts. What does the engine do?

- [x] It records the operations that ran this time
- [ ] It fails, because the graph must be fixed
- [ ] It records both branches and averages them
- [ ] It records only the branch used most often

> The graph is built again on each forward pass, from whatever ran. Different inputs can give different graphs.

## At a plus node, the output has gradient 4. What do its two inputs get?

- [ ] 2 each
- [ ] 4 times their own values
- [ ] 4 times the value of the other input
- [x] 4 each

> Adding passes the gradient on unchanged to both inputs. It is not shared out: a small rise in either input raises the sum by the full amount.

## e = a * b with a = 5, b = 2, and e has gradient 3. What is the gradient of a?

- [x] 6
- [ ] 15
- [ ] 3
- [ ] 10

> It is the gradient of e times the other input: 3 x 2 = 6. The value 15 is the gradient of b.

## In which order must the backward pass visit the nodes?

- [ ] Inputs first, because they have known values
- [ ] Any order, because gradients are added
- [x] Each node after all the nodes that use it
- [ ] Each node before all the nodes that use it

> A node may pass on its gradient only when it is complete, and it is complete when every node that uses the value has sent its share.

## Why are gradients added instead of replaced?

- [ ] It keeps them from becoming negative
- [ ] It makes the backward pass faster
- [x] A value can be used in more than one place
- [ ] It keeps the gradients of earlier steps

> Each use sends back its own share, and the total effect is the sum. Keeping gradients from earlier steps is a side effect that you must prevent with a reset.

## A network has 2 inputs, one hidden layer of 3 neurons and 1 output. How many parameters does it have?

- [ ] 9
- [ ] 12
- [x] 13
- [ ] 6

> The hidden layer has 3 x (2 + 1) = 9 and the output has 1 x (3 + 1) = 4. Together that is 13. Without biases it would be 9.

## What happens if you forget to zero the gradients?

- [ ] Training stops with an error at the second step
- [ ] Each update uses a gradient of 0
- [ ] The gradients are averaged over all steps so far
- [x] Each update uses the sum of old and new gradients

> The backward pass adds to what is there, so old gradients stay and the steps tend to grow.
