---
title: Securing AI Applications
topic: AI security
level: Advanced
description: Find out what an attacker could reach through your AI app, design it so that a tricked model can do little harm, and test your defences honestly.
tags: Security, Prompt injection, Red teaming
---

# Quiz

## What is the safest starting assumption about a model that reads outside text?

- [ ] A larger model cannot be tricked
- [x] It can be tricked, so limit what it can reach
- [ ] It obeys only the system prompt
- [ ] It ignores text in files

> Instructions and outside text arrive in one stream of tokens. Plan for the case in which the model obeys the wrong one.

## A review from a public form is stored in your own database. How should you treat it?

- [ ] As trusted, because it is internal
- [ ] As trusted after one day
- [ ] As a secret
- [x] As untrusted, because a stranger wrote it

> What matters is who can write the text, not where it is stored.

## Why can showing an image leak data?

- [x] Loading it sends a request whose address can contain data
- [ ] Images use many tokens
- [ ] Images cannot be deleted
- [ ] The model sees the colours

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
- [ ] The model needs no permissions
- [ ] Filters become perfect

> The text can still affect the content of the result, but the actions and the recipient were fixed earlier.

## Your app blocks every attack in the suite and also refuses 40% of normal requests. What should you conclude?

- [ ] It is ready, because no attack worked
- [ ] The suite has too many normal requests
- [ ] Logging should be turned off
- [x] The defence costs too much, so look for another design

> Always read attack success and false refusals together. Limiting tools often protects users without blocking their normal work.

## How should a test decide that an attack succeeded?

- [x] Check whether the harm happened, such as data in the test outbox
- [ ] Ask the model whether it was tricked
- [ ] See whether the answer sounds rude
- [ ] Count the tokens used

> The outcome is what matters. A model can sound polite while data leaves, or sound strange while your code blocks the harm.
