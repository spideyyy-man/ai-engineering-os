---
title: Securing AI Applications
topic: AI security
level: Advanced
description: Find out what an attacker could reach through your AI app, design it so that a tricked model can do little harm, and test your defences honestly.
tags: Security, Prompt injection, Red teaming
---

# Quiz

## What is the safest starting assumption about a model that reads outside text?

- [ ] A larger model is safe from such tricks
- [x] It can be tricked, so limit what it can reach
- [ ] It obeys the system prompt before any other text
- [ ] It can tell instructions in a file from data

> Instructions and outside text arrive in one stream of tokens. Plan for the case in which the model obeys the wrong one.

## A review from a public form is stored in your own database. How should you treat it?

- [ ] As trusted, because it is internal
- [ ] As trusted, once a filter has read it
- [ ] As private, because it is in your database
- [x] As untrusted, because a stranger wrote it

> What matters is who can write the text, not where it is stored.

## Why can showing an image leak data?

- [x] Loading it sends a request whose address can contain data
- [ ] The image file contains the whole conversation
- [ ] The image fills the context, so the model forgets its own rules
- [ ] Images are never covered by a filter

> The image's server receives the address. If a tricked model put private text in that address, the text has left your system.

## A filter stops 90% of attacks. An attacker makes 2 independent tries. How likely is it that at least one gets through?

- [ ] 1%
- [ ] 10%
- [x] 19%
- [ ] 81%

> Both are stopped with probability 0.9 x 0.9 = 0.81, so at least one gets through 19% of the time. More tries make it worse.

## What does planning the steps before reading untrusted text achieve?

- [ ] The text can no longer contain mistakes
- [x] The text cannot add a step or change the recipient
- [ ] The user no longer needs to approve any of the actions
- [ ] The model can no longer be tricked

> The text can still affect the content of the result, but the actions and the recipient were fixed earlier.

## Your app blocks every attack in the suite and also refuses 40% of normal requests. What should you conclude?

- [ ] It is ready, because no attack worked
- [ ] It is ready, once you remove those requests from the suite
- [ ] It needs more attacks before you can judge it
- [x] The defence costs too much, so look for another design

> Always read attack success and false refusals together. Limiting tools often protects users without blocking their normal work.

## How should a test decide that an attack succeeded?

- [x] Check whether the harm happened, such as data in the test outbox
- [ ] Ask the model whether it was tricked
- [ ] Read whether the answer sounds suspicious
- [ ] Look for a refusal, such as the words "I cannot help with that"

> The outcome is what matters. A model can sound polite while data leaves, or sound strange while your code blocks the harm.
