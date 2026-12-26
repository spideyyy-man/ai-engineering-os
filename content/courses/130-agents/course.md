---
title: Building AI Agents
topic: Agents
level: Advanced
description: Tool use, agent loops and the guardrails that keep them safe and affordable.
tags: Tools, Agents, Security
---

# Quiz

## Who executes a call to a tool that you defined?

- [ ] The model, while it writes the answer
- [x] Your code, after the model asks for it
- [ ] The provider, before the model starts
- [ ] The user, by approving the message

> The model only returns a tool name and arguments. Your code decides whether to run it, and runs it.

## The model asks to read order 104512, and the arguments match the schema. What must your code still check?

- [ ] That the ID is a string of digits
- [ ] That the model is confident about the ID
- [ ] That the tool description is up to date
- [x] That the logged-in user may see that order

> The schema has already checked the shape. The model can ask for any ID, so permission checks belong in your code.

## A tool gets a date in the wrong format. What should it return?

- [x] An error that names the problem and shows a valid date
- [ ] An empty result, so that the agent can move on
- [ ] The result for today's date, because that is a sensible default
- [ ] A numeric error code, to save tokens

> The model reads the error and can correct its next call. An empty result looks like "nothing found", and a silent default gives a wrong answer that nobody notices.

## A run sends 2,000 input tokens in its first call, and each step adds 1,000. How many does it send in four calls?

- [ ] 5,000
- [ ] 8,000
- [x] 14,000
- [ ] 20,000

> 2,000 + 3,000 + 4,000 + 5,000 = 14,000. Every call sends the whole history again, so 5,000 is only the size of the last one.

## Every night, the same three steps turn a sales file into a summary. What should you build?

- [ ] An agent with three tools
- [x] A workflow in ordinary code
- [ ] Three agents and a manager
- [ ] An agent with a limit of three steps

> Fixed steps in ordinary code are cheaper, faster and easier to test than letting a model decide each time.

## An agent reads public web pages and your private notes. Which change best stops a page from stealing the notes?

- [ ] Telling it firmly to ignore instructions in web pages
- [ ] Setting the temperature to 0
- [ ] Logging every page that it opens
- [x] Letting it send nothing out, web requests included

> Without a way out, the notes cannot reach a stranger even if the agent is tricked. The prompt only lowers the risk, and the log tells you about the theft afterwards.

## Which task suits an agent best?

- [x] Fixing a bug that has a failing test
- [ ] Turning dates into one format
- [ ] Paying invoices without review
- [ ] Sorting emails into three fixed folders

> The path is unclear, the result is valuable, and tests reveal errors. The formatting and sorting tasks have known steps, and payment errors are costly.

## Your API needs five calls, always in the same order, to schedule a meeting. What should the agent get?

- [ ] Five tools, one for each call
- [ ] Five tools, and a prompt that gives the order
- [x] One tool that schedules a meeting
- [ ] One tool that can call any endpoint

> Code can run the five steps in a fixed order. The agent then makes one choice instead of five that must all be right.

## An agent makes each call correctly 80% of the time and cannot repair mistakes. How often does a chain of three calls go right?

- [ ] 80%
- [x] About 51%
- [ ] About 27%
- [ ] 40%

> 0.8 x 0.8 x 0.8 = 0.512. Small error rates add up over a chain, which is why fewer, larger tools often help.
