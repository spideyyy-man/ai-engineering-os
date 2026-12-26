---
title: Maths for AI Engineers
topic: Maths
level: Beginner
description: Vectors, derivatives and probability, with only the parts you meet when you work with models.
tags: Vectors, Calculus, Probability
---

# Quiz

## A has shape (4, 3) and B has shape (3, 5). What is the shape of A @ B?

- [x] (4, 5)
- [ ] (3, 3)
- [ ] (5, 4)
- [ ] It is not allowed

> The inner sizes match and disappear, which leaves the outer ones: 4 and 5.

## What is the dot product of [2, 3] and [4, 1]?

- [ ] 8
- [ ] 10
- [x] 11
- [ ] 24

> 2 x 4 = 8 and 3 x 1 = 3, and 8 + 3 = 11.

## What is the derivative of (3w)² at w = 1?

- [ ] 6
- [ ] 9
- [ ] 12
- [x] 18

> The outer derivative is 2 x 3 = 6 and the inner one is 3, so the chain rule gives 18.

## The gradient points towards the steepest increase. Which way does training step?

- [ ] The same way
- [x] The opposite way
- [ ] At a right angle
- [ ] In a random direction

> Training wants a lower loss, so it steps against the gradient.

## A test for a rare problem comes back positive. What should you also ask?

- [x] How rare the problem is
- [ ] Who wrote the test
- [ ] How long the test took
- [ ] Whether the test uses logarithms

> If the problem is rare, false alarms can outnumber the real cases, even with a good test.

## Why do we add log probabilities instead of multiplying probabilities?

- [ ] It gives a higher score
- [ ] It makes the model smaller
- [x] It avoids numbers too small to store
- [ ] It removes unlikely tokens

> A product of hundreds of small numbers rounds to 0, while the sum of their logarithms stays easy to store.
