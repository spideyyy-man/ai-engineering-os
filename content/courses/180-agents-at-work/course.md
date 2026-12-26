---
title: Agents at Work
topic: Agents
level: Advanced
description: Work well with coding agents, let an agent use a screen safely, and decide when several agents are better than one.
tags: Coding agents, Computer use, Multi-agent
---

# Quiz

## Which task gives a coding agent the best start?

- [ ] "Improve the login, write clean code and be very careful"
- [ ] "Fix all the bugs in src/auth, and add tests where useful"
- [x] "Login fails after a timeout. Add a failing test, then fix src/auth"
- [ ] "Users say that login is broken. Rewrite src/auth from the start"

> It names the symptom, the place and a check that shows when the work is finished.

## An agent's change passes all tests, but its diff removes lines from an old test. What should you do?

- [x] Find out why before you accept it
- [ ] Merge it, because the tests pass
- [ ] Raise the number of new tests
- [ ] Ask the agent whether it is sure

> A weakened test can hide a broken feature. Passing tests count only if the tests still check the right thing.

## A program offers a good API for your task. What should the agent use?

- [ ] Screenshots, because they work everywhere
- [ ] The page structure, because it is exact
- [ ] Screenshots and the page structure together
- [x] The API

> One API call can replace many clicks, and every click is another chance to fail. Keep the screen for steps without an API.

## Each step works 98% of the time and a task has 30 independent steps. About how often does the whole task succeed?

- [ ] 98%
- [x] 55%
- [ ] 30%
- [ ] 2%

> 0.98 multiplied by itself 30 times is about 0.55. Small error rates add up over long tasks.

## A click on "Pay" gives no visible answer. What should the agent do next?

- [ ] Click again, because the first click failed
- [ ] Report success, because there was no error
- [x] Check whether the payment went through
- [ ] Restart the whole task

> The first click may have worked. A second one could pay twice, so look at the state before trying again.

## Which job suits several agents best?

- [x] Researching ten separate companies
- [ ] Fixing one bug that nobody can explain yet
- [ ] Rewriting one file in a consistent style
- [ ] A chain where each step needs the last

> The ten parts do not depend on each other, so workers can do them at the same time.

## Two workers edit the same file in parallel. What is the main risk?

- [ ] They read the file too often
- [ ] One of them has nothing to do
- [ ] The orchestrator runs out of tokens
- [x] Their choices do not fit together

> Neither worker sees the decisions of the other. Let one agent write, or give each worker its own files.
