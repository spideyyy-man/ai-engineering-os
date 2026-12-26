---
title: An evaluation suite that blocks bad changes
type: Production
description: Turn real failures into tests that run on every prompt change.
hours: 8–12 hours
tags: Evals, CI
needs: An AI feature you have built, such as the support bot, and a CI service such as GitHub Actions.
---

## Read real outputs

Collect 50 outputs and read all of them. Write one short note on each thing that is wrong.

> Done when: You have 50 notes, written before you chose any metric.

## Group the failures

Sort the notes into 4 to 8 kinds of failure and count them.

> Done when: You have a table that shows the most frequent kind first.

## Check with code where you can

Write exact checks for what code can decide: valid JSON, an existing source, a maximum length, no forbidden content.

> Done when: Each check fails on an old bad output and passes on a corrected one.

## Add a model as grader

For one failure that needs judgement, write a grader that answers only pass or fail, with a reason. Label 40 outputs yourself and compare.

> Done when: You know how often the grader agrees with you, separately for passes and for failures.

## Run it on every change

Run the suite in CI for each prompt or model change, and compare with the last accepted version.

> Done when: A prompt you made worse on purpose is blocked.

## Keep a set unseen

Put a third of the cases aside and look at their results only before a release.

> Done when: You can report results on cases you never tuned for.

## Learn from production

Each week, add a few real failures to the suite, without personal data.

> Done when: The suite has grown by at least 10 real cases.
