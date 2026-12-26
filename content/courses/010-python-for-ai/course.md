---
title: Python for AI Engineers
topic: Python
level: Beginner
description: The slice of Python and NumPy you use every day when working with models.
tags: Python, NumPy
---

# Quiz

## x has shape (8, 10, 64). What is the shape of x.mean(axis=1)?

- [x] (8, 64)
- [ ] (10, 64)
- [ ] (8, 10)
- [ ] (8, 1, 64)

> Averaging over axis 1 removes the axis of size 10 and leaves (8, 64).

## Which shapes can be broadcast together?

- [ ] (4, 3) and (4,)
- [x] (4, 3) and (4, 1)
- [ ] (4, 3) and (2, 3)
- [ ] (4, 3) and (4, 2)

> Lined up from the right, 3 and 1 match because a size of 1 stretches, and 4 equals 4.

## What is the main benefit of reading a file with a generator?

- [ ] Random access to rows
- [ ] It is type-checked
- [x] Memory use stays flat
- [ ] It can be read many times

> It holds one item at a time, however long the file is. In return, you can only go through it once.

## You have (batch, tokens, size) and need (tokens, batch, size). What do you use?

- [ ] reshape
- [x] transpose
- [ ] flatten
- [ ] mean

> transpose swaps axes and keeps every number with its token. reshape gives the right shape but mixes up the numbers.

## a has shape (3, 1) and b has shape (3,). What is the shape of a - b?

- [ ] Same as a
- [ ] Same as b
- [ ] It raises an error
- [x] A 3 by 3 grid

> Both stretch to (3, 3). NumPy raises no error, which makes this bug easy to miss.

## You loop over the same generator a second time. What happens?

- [x] The second loop sees nothing
- [ ] It starts again
- [ ] It raises an error
- [ ] It runs backwards

> A generator is used up after one pass. Call the function again to get a new one.
