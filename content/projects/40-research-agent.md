---
title: Research agent with guardrails
type: Production
description: Build an agent that answers a question with tools, within a fixed budget.
hours: 10–15 hours
tags: Agents, Tools, Security
needs: A language model that supports tool calling and one safe data source, such as a public API.
---

## Define success

Write 15 tasks with answers you can check. Include 3 that cannot be done with the tools you plan to offer.

> Done when: A script can mark each answer as right or wrong.

## Write the tools

Start with two read-only tools. Check the arguments and return errors that say what to do next.

> Done when: Each tool has tests for good input, bad input and no result.

## Write the loop

Write it yourself, without a framework: call the model, run the tools, add the results and repeat.

> Done when: The agent stops at a step limit and at a token budget.

## Log every step

Record each model call, tool call, result, token count and duration.

> Done when: You can explain any wrong answer by reading its log.

## Measure

Run the 15 tasks three times each. Report the success rate, the average number of steps and the cost.

> Done when: You have the three numbers, and know which tasks are unreliable.

## Attack it

Hide instructions in the data a tool returns. Then add one tool that changes something, and require a person to approve it.

> Done when: The hidden instruction cannot trigger the change without approval.

## Compare with a workflow

Solve the same tasks with fixed steps in plain code.

> Done when: You can say when the agent is worth its extra cost.
