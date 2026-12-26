---
title: Evaluation in Practice
topic: Production
level: Advanced
description: Find out how your AI feature really fails, build graders you can trust, read small test results honestly, and test agents.
tags: Evals, Error analysis, LLM judge
---

# Quiz

## What should you do first to improve an AI feature?

- [ ] Buy a hallucination score
- [ ] Pick the top model on a public benchmark
- [x] Read real traces and note what fails
- [ ] Write 50 judges

> Error analysis shows how your own system fails. Generic scores and benchmarks do not.

## When can you stop reading traces?

- [x] When new ones show no new kinds of failure
- [ ] After exactly 10
- [ ] When all of them pass
- [ ] Never

> This is called saturation. Reading more then teaches you little until something changes.

## Three experts label the same traces differently. What does that usually mean?

- [ ] The model is broken
- [ ] One expert is lying
- [ ] You need a larger model
- [x] The task is not defined clearly enough

> If experts cannot agree on what is right, the instructions leave too much open for a model as well.

## 90 of 100 traces are good. A judge passes all 100. What is wrong?

- [ ] Nothing, it is 90% accurate
- [x] It finds none of the failures
- [ ] It is too strict
- [ ] It needs a 1 to 5 scale

> Overall agreement looks high only because most traces are good. It catches 0 of the 10 bad ones.

## Why prefer pass or fail to a score from 1 to 5?

- [x] It is easier to define and to check
- [ ] Models cannot count to 5
- [ ] It uses no tokens
- [ ] It is always correct

> You need examples for only two groups, and the result leads straight to a decision.

## A hand-picked set of hard cases passes 100%. What do you know about live users?

- [ ] All of them get good answers
- [ ] Half of them get good answers
- [x] Very little, because it is not a random sample
- [ ] The test set is too large

> Hand-picked cases protect against old bugs. To estimate quality for users, take a random sample of real traffic.

## An agent writes "Your refund is done". How do you grade the run?

- [ ] Pass, because it said so
- [ ] Ask it whether it is sure
- [x] Check whether the refund is in the database
- [ ] Compare its steps with one fixed list

> Grade the outcome, not the claim. A fixed list of steps would also reject good runs that took another route.

## An agent succeeds on 90% of tries. How often do two tries in a row both succeed?

- [x] 81%
- [ ] 90%
- [ ] 99%
- [ ] 180%

> 0.9 x 0.9 is 0.81. The chance that at least one of the two succeeds is 99%.
