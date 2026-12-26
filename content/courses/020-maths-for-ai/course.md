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

## You multiply a vector by 10. What happens to its cosine similarity with another vector?

- [ ] It becomes 10 times larger
- [ ] It becomes 10 times smaller
- [ ] It becomes exactly 1
- [x] It stays the same

> Cosine similarity compares directions only, and a longer arrow points the same way. The dot product would become 10 times larger.

## What is the derivative of (3w)² at w = 1?

- [ ] 6
- [ ] 9
- [ ] 12
- [x] 18

> The outer derivative is 2 x 3 = 6 and the inner one is 3, so the chain rule gives 18. If you got 6, you left out the inner derivative.

## The gradient for the weights [w1, w2] is [5, -2]. Which small step lowers the loss?

- [ ] Raise both weights
- [x] Lower w1 and raise w2
- [ ] Raise w1 and lower w2
- [ ] Lower both weights

> The gradient points towards higher loss, so step the other way in each position: down for w1 and up for w2.

## A test for a rare problem comes back positive. What else do you need to judge the result?

- [x] How rare the problem is, and how often the test gives false alarms
- [ ] How many cases of the problem the test finds, and nothing more
- [ ] Whether the test gives the same result when it is run again
- [ ] How many people have taken the test so far

> If the problem is rare, false alarms can outnumber the real cases, even when the test finds nearly all of those.

## Why do we add log probabilities instead of multiplying probabilities?

- [ ] It gives a different and fairer ranking of texts
- [ ] It makes the model itself smaller
- [x] It avoids numbers too small to store
- [ ] It removes the unlikely tokens

> A product of hundreds of small numbers rounds to 0, while the sum of their logarithms stays easy to store. The ranking is the same, because a larger product always has a larger logarithm.

## A model's perplexity on a text falls from 20 to 10. What does that tell you?

- [ ] It makes half as many mistakes in its answers
- [x] It is as unsure as with 10 equal options, not 20
- [ ] It gives each token a probability of 10%
- [ ] It needs half as many tokens for the text

> Perplexity describes uncertainty about the next token, as a number of equally likely options. It is an average, so single tokens can be far above or below 10%.
