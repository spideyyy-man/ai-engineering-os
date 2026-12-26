---
title: Building AI Agents
topic: Agents
level: Advanced
description: Tool use, agent loops and the guardrails that keep them safe and affordable.
tags: Tools, Agents, Security
---

# Quiz

## Who executes a tool call?

- [ ] The model
- [x] Your code
- [ ] The tokenizer
- [ ] The vector database

> The model only returns a tool name and arguments. Your code decides whether to run it, and runs it.

## The steps never change. What should you build?

- [ ] A multi-agent system
- [ ] A fine-tuned model
- [ ] A longer prompt
- [x] A workflow

> Fixed steps in ordinary code are cheaper, faster and easier to test than letting a model decide each time.

## What is the best defence against prompt injection?

- [ ] A firm system prompt
- [x] Limiting permissions and confirming risky actions
- [ ] A lower temperature
- [ ] Hiding the prompt

> No prompt stops every attack, so limit the damage a tricked agent could do.

## Why do long agent runs get expensive?

- [ ] Tools always cost money
- [ ] The model grows
- [x] Each call sends the whole history again
- [ ] Logs are billed per line

> Every step adds messages, and the next call pays for all of them again.

## A tool gets a bad argument. What should it return?

- [x] A clear error that says how to fix the call
- [ ] An empty string
- [ ] A made-up result
- [ ] The whole database

> The model reads the error and can correct its next call. An empty result looks like "nothing found".

## The model asks to read order 104512. What must your code check?

- [ ] The temperature
- [ ] Whether the ID is even
- [ ] The length of the prompt
- [x] Whether this user may see that order

> The model can ask for any ID, so permission checks belong in your code.

## Which task suits an agent best?

- [x] Fixing a bug, with tests that show success
- [ ] Turning dates into one format
- [ ] Paying invoices without review
- [ ] Sorting emails into three folders

> The path is unclear, the result is valuable, and tests reveal errors. The formatting and sorting tasks have known steps, and payment errors are costly.

## Your API needs five calls to schedule a meeting. What should the agent get?

- [ ] Five tools, one for each call
- [x] One tool that schedules a meeting
- [ ] The API documentation
- [ ] A larger model

> Code can run the five steps in a fixed order. The agent then makes one choice instead of five that must all be right.
