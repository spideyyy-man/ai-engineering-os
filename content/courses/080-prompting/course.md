---
title: Prompting and Structured Output
topic: Prompting
level: Beginner
description: Write prompts that behave like specifications and return data your code can trust.
tags: Prompts, JSON
---

# Quiz

## What do few-shot examples teach best?

- [ ] New facts after training
- [x] Format and edge cases
- [ ] Faster inference
- [ ] A larger vocabulary

> They show the pattern to follow. They do not change the model's weights or reliably add knowledge.

## The reply is valid JSON. What should the code do next?

- [ ] Trust it
- [ ] Convert it to XML
- [x] Validate the values
- [ ] Lower top-p

> Valid JSON only means it can be parsed. The values can still be wrong or impossible.

## Why allow "unknown" in a schema?

- [x] It avoids forcing invented values
- [ ] It saves tokens
- [ ] JSON requires it
- [ ] It speeds up parsing

> If every field must have a value, the model has to make one up when the text does not say.

## Which instruction is easiest to test?

- [ ] Be concise
- [x] Use at most 3 sentences
- [ ] Do not be boring
- [ ] Write it well

> You can count sentences. The other three depend on opinion.

## Your prompt includes text from a customer. How should you add it?

- [ ] Mix it into the instructions
- [ ] Translate it first
- [x] Between clear markers, described as data
- [ ] In capital letters

> Markers show where the data starts and ends. They lower the risk of injected instructions but do not remove it.

## Which examples help a classification prompt most?

- [x] Cases near the boundary between labels
- [ ] Only the easiest cases
- [ ] The same case many times
- [ ] Cases from the test set

> The model already gets easy cases right. Borderline ones show where you draw the line.
