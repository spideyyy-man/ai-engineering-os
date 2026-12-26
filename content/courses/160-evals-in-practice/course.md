---
title: Evaluation in Practice
topic: Production
level: Advanced
description: Find out how your AI feature really fails, build graders you can trust, read small test results honestly, and test agents.
tags: Evals, Error analysis, LLM judge
---

# Quiz

## Your assistant disappoints users, and you do not know why. What should you do first?

- [ ] Add a ready-made hallucination score
- [ ] Move to the top model on a public benchmark
- [x] Read real traces and note what fails
- [ ] Write a judge for each failure you can imagine

> Error analysis shows how your own system fails. Generic scores and benchmarks do not, and imagined failures are often not the real ones.

## You have read 120 traces, and the last 40 showed no new kind of failure. What now?

- [x] Stop reading and fix the main failures
- [ ] Read 40 more to be certain
- [ ] Conclude that the system has no failures
- [ ] Start again with stricter rules

> This is saturation: more of the same teaches you little. Fix something, and read again after the change. No new kinds of failure does not mean no failures.

## Three experts label the same traces differently. What does that usually mean?

- [ ] The model gives random answers
- [ ] At least two of the experts need training
- [ ] You need more traces
- [x] The task is not defined clearly enough

> If experts cannot agree on what is right, the instructions leave too much open for a model as well.

## 90 of 100 traces are good. A judge passes all 100. How good is it?

- [ ] Good, because it agrees in 90% of cases
- [x] Useless, because it finds none of the failures
- [ ] Too strict, because it passes everything
- [ ] Unknown, because 100 traces are too few to say

> Overall agreement looks high only because most traces are good. It catches 0 of the 10 bad ones, and finding those was its job.

## A judge is right on 80% of true passes and 90% of true fails. It passes 59% of new traces. What is the real pass rate?

- [ ] 47%
- [ ] 59%
- [x] 70%
- [ ] 74%

> (0.59 + 0.90 - 1) / (0.80 + 0.90 - 1) = 0.49 / 0.70 = 0.70. Check: 80% of 70 is 56, and 10% of 30 is 3, together 59.

## A colleague reports "100% correct" on 10 random cases. What is the honest summary?

- [ ] The system does not make mistakes
- [ ] The test is worthless and should be deleted
- [x] The true rate could well be below 80%
- [ ] The true rate is between 95% and 100%

> The 95% interval for 10 of 10 goes from about 72% to 100%. The result is encouraging and not yet precise.

## A hand-picked set of hard cases passes 100%. What do you know about live users?

- [ ] All of them get good answers, because the cases are hard
- [ ] Nearly all of them get good answers
- [ ] The test set needs to be smaller
- [x] Very little, because it is not a random sample

> Hand-picked cases protect against old bugs. To estimate quality for users, take a random sample of real traffic.

## An agent writes "Your refund is done". How do you grade the run?

- [ ] Ask a judge whether the message is polite and clear
- [x] Check whether the refund is in the database
- [ ] Ask the agent to confirm that it is sure
- [ ] Compare its steps with one fixed list

> Grade the outcome, not the claim. A fixed list of steps would also reject good runs that took another route.

## An agent succeeds on 90% of tries, independently. How often do two tries in a row both succeed?

- [x] 81%
- [ ] 90%
- [ ] 95%
- [ ] 99%

> 0.9 x 0.9 is 0.81. The chance that at least one of the two succeeds is 99%.
