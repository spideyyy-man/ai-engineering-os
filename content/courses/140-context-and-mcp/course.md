---
title: Context Engineering and MCP
topic: Context & MCP
level: Advanced
description: Choose what a model sees, remember what matters, connect tools through an open standard, and package know-how as skills.
tags: Context, Memory, MCP
---

# Quiz

## An agent gives worse answers after 60 steps, although its history still fits in the window. What is the likely cause?

- [ ] The model has learned bad habits during this long session
- [x] The long history makes the relevant parts harder to use
- [ ] The provider limits the quality of long sessions
- [ ] The window shrinks with every step

> Fitting is not the same as reading well. Models use long inputs less reliably, so shorten the history before the window is full. The model itself does not change during a session.

## A window has 50,000 tokens. Fixed text takes 6,000 and the answer needs 4,000. Each step adds 2,000. How many steps fit?

- [x] 20
- [ ] 22
- [ ] 25
- [ ] 40

> 50,000 - 6,000 - 4,000 = 40,000, and 40,000 / 2,000 = 20. The answer 22 forgets the room for the reply, and 25 ignores the fixed text as well.

## An agent must read 30 long files to answer one side question. Which technique keeps the main context small?

- [ ] Putting all 30 files into the system prompt
- [ ] Compacting the history before it starts to read
- [ ] Saving the 30 files as notes for the main agent
- [x] A sub-agent that reads them and returns the answer

> The sub-agent fills its own context and gives back a few lines. Compacting first makes room, but the 30 files would fill it again.

## How does an assistant know something you told it last week?

- [ ] It learned it during that chat
- [ ] It keeps your chat open in the background
- [x] The app stored it and sent it again
- [ ] The provider retrains it every night

> The model keeps nothing between calls. Memory is storage plus a way to load the right part of it.

## Notes from 5 March and 9 June give different phone numbers for the same user. What should the memory have done?

- [ ] Kept both, so that the model can choose
- [x] Replaced the older note when the newer one came
- [ ] Refused the second one, because it contradicts the first
- [ ] Deleted both and waited for the user to repeat it

> Two notes on one topic contradict each other, and the model may pick the wrong one. One dated note does not.

## In MCP, what is the host?

- [ ] The machine that runs the server
- [ ] The program that offers the tools and data
- [ ] The person who approves the calls
- [x] The AI application, such as an editor

> The host is the application. It creates one client for each server it connects to.

## Which statement about MCP is true?

- [ ] The model connects to each server by itself
- [ ] A server must be written by the company that made the model
- [x] The host passes the model's tool calls on to the server
- [ ] A server that uses MCP has been checked for safety

> The model only asks for a tool, and the host's client sends the call. MCP says how messages look. It says nothing about whether a server deserves your trust.

## Your MCP tool gets a customer number that has the right format but does not exist. What should the function do?

- [ ] Return the text "Error: unknown customer" as its result
- [ ] Let the `KeyError` from the lookup reach the SDK
- [x] Raise a `ToolError` that says what to check next
- [ ] Add the valid customer numbers to the input schema

> A `ToolError` marks the call as failed and gives the model your message. A returned text counts as a success, and the SDK replaces the text of an unexpected exception with a general one.

## A remote MCP server receives a genuine, unexpired token that was issued for a different service. What should it do?

- [x] Refuse it with `401`, because it was not issued for this server
- [ ] Accept it, because the sign-in service is the same
- [ ] Accept it for tools that only read data
- [ ] Pass it on to the other service and wait for the answer

> A server accepts only tokens issued for it. Otherwise any service that receives a user's token could use it to act as that user on your server.

## Which part of a skill does the agent see before it needs the skill?

- [x] Its name and description
- [ ] The first 500 lines of `SKILL.md`
- [ ] The list of its scripts
- [ ] Nothing at all

> The description decides whether the skill is opened, so it must say what the skill does and when to use it.

## Your agent can already create invoices with a tool, but it keeps forgetting your numbering rules. What do you add?

- [ ] A second tool that also creates invoices
- [x] A skill that explains how invoices are numbered
- [ ] An MCP server that connects to the invoice system
- [ ] A larger context window

> Access is there, but the know-how is missing. That is what a skill is for. If the numbering must never be wrong, let a script or the tool itself produce the number.
