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

> Averaging over axis 1 removes the axis of size 10 and leaves (8, 64). You would get (8, 1, 64) with keepdims=True.

## x has shape (16, 50, 300): sentences, tokens, numbers. How do you get the last token of every sentence?

- [ ] x[-1]
- [ ] x[:, :, -1]
- [x] x[:, -1]
- [ ] x[-1, :]

> The first colon keeps all 16 sentences, and -1 picks the last of the 50 tokens. x[-1] is the last sentence instead.

## A project worked in March. In June, a colleague installs it from scratch and it fails, although the code is the same. What would have prevented this?

- [ ] Sharing the .venv folder together with the code
- [ ] Installing the packages again in the same order
- [x] Sharing a lock file with the exact versions
- [ ] Writing the project as a notebook

> Without exact versions, the colleague gets whatever is newest in June. The .venv folder is made for one computer and does not travel well.

## You pushed a file with an API key to a public repository two minutes ago. What do you do first?

- [ ] Delete the key from the file and push again
- [x] Cancel the key at the provider and create a new one
- [ ] Add the file to .gitignore
- [ ] Make the repository private

> The key must count as stolen, because the old version stays in the history and may already be copied. Clean up the repository after the key is dead.

## Which shapes can be broadcast together?

- [ ] (4, 3) and (4,)
- [x] (4, 3) and (4, 1)
- [ ] (4, 3) and (2, 3)
- [ ] (4, 3) and (4, 2)

> Lined up from the right, 3 and 1 match because a size of 1 stretches, and 4 equals 4. With (4,), the 4 would line up with the 3.

## You have (batch, tokens, size) and need (tokens, batch, size). What do you use?

- [ ] reshape, because it can produce any shape with the same total
- [ ] mean, because the two axes must be combined
- [ ] flatten, because the order of the axes changes
- [x] transpose, because each number must stay with its token

> transpose swaps axes and keeps every number with its token. reshape gives the right shape but mixes up the numbers.

## a has shape (3, 1) and b has shape (3,). What is the shape of a - b?

- [ ] (3, 1), the same as a
- [ ] (3,), the same as b
- [ ] There is none: it raises an error
- [x] (3, 3), a full grid

> Both stretch to (3, 3). NumPy raises no error, which makes this bug easy to miss.

## Which job is a poor fit for a vectorised operation?

- [ ] Adding 1 to every number in a large array
- [ ] Setting all negative numbers to 0
- [x] Generating text, where each token depends on the one before
- [ ] Dividing each row by its sum

> The other jobs do the same thing to every element, so NumPy can do them in one call. When a step needs the result of the step before, a loop is right.

## A generator reads a 200 GB file on a laptop with 16 GB of memory. Why does this work?

- [ ] It compresses the rows as it reads them
- [x] It holds only the current row in memory
- [ ] It loads the rows into the graphics card
- [ ] It reads the file once and saves an index

> A generator produces one item, pauses, and produces the next only when asked. The size of the file does not matter.

## You train for two epochs with the same generator object. What happens in the second epoch?

- [x] The loop ends at once, because the generator is used up
- [ ] The generator starts again from the first row
- [ ] Python raises an error about a closed file
- [ ] The rows come back in reverse order

> A generator gives each item once. Call the function again at the start of each epoch to get a new one.
