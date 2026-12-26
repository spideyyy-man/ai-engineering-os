---
title: Context Engineering and MCP
topic: Context & MCP
level: Advanced
description: Choose what a model sees, remember what matters, connect tools through an open standard, and package know-how as skills.
tags: Context, Memory, MCP
---

# Quiz

## What is the aim of context engineering?

- [ ] To fill the window
- [x] The smallest set of tokens that does the job
- [ ] To avoid instructions
- [ ] To train the model

> Extra tokens cost money and time, and they can make the answer worse.

## What should a compacted history always keep?

- [ ] Every tool result
- [ ] The greeting
- [ ] The longest messages
- [x] Decisions and open problems

> The next steps depend on what was decided and what is still unsolved. Old tool output can usually be fetched again.

## How does a model remember something from last week?

- [x] Your app stored it and sent it again
- [ ] It learned it during the chat
- [ ] It searches its own weights
- [ ] The provider retrains it nightly

> The model keeps nothing between calls. Memory is storage plus a way to load the right part of it.

## A user's address changes. What should the memory do?

- [ ] Keep both addresses
- [ ] Ignore the change
- [x] Replace the old note
- [ ] Delete all notes

> Two notes on one topic contradict each other. One dated note does not.

## In MCP, what is the host?

- [ ] The computer in the data centre
- [x] The AI application
- [ ] The tool
- [ ] The user

> The host is the application, such as an editor. It creates one client for each server it connects to.

## Which three things can an MCP server offer?

- [ ] Models, weights and data
- [ ] Users, roles and rights
- [ ] Files, folders and links
- [x] Tools, resources and prompts

> Tools do something, resources provide data, and prompts are reusable templates.

## Which part of a skill does the agent see before it needs the skill?

- [ ] The whole folder
- [x] Its name and description
- [ ] Only the scripts
- [ ] Nothing at all

> The description decides whether the skill is opened, so it must say what the skill does and when to use it.
