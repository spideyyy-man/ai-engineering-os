---
title: Prompting and Structured Output
topic: Prompting
level: Beginner
description: Write prompts that behave like specifications and return data your code can trust.
tags: Prompts, JSON
---

# Quiz

## Which instruction is easiest to test?

- [ ] Be concise and get to the point quickly
- [x] Use at most 3 sentences
- [ ] Do not bore the reader
- [ ] Write it as an expert would

> You can count sentences. The other three depend on opinion.

## Your prompt includes text from a customer. How should you add it?

- [ ] At the end of your instructions, in the same paragraph
- [ ] After removing every word that looks like a command
- [x] Between clear markers, described as data
- [ ] In the system prompt, so the model takes it seriously

> Markers show where the data starts and ends. They lower the risk of injected instructions but do not remove it. The system prompt is the worst place, because the model gives it the most weight.

## A model gets the content right but returns a different layout each time. What do you try first?

- [x] Two or three examples in the exact layout
- [ ] Fine-tuning on a few hundred replies
- [ ] A request to think step by step
- [ ] A longer description of the subject

> Examples show a layout better than words describe it, and they cost minutes to try.

## Which examples help a classification prompt most?

- [x] Cases near the boundary between labels
- [ ] The most common cases in your data
- [ ] Several versions of the same clear case
- [ ] Cases taken from the test set

> The model already gets clear cases right. Borderline ones show where you draw the line. Examples from the test set make the score meaningless.

## A few-shot prompt has 9 examples labelled "ok" and 1 labelled "fraud". What should you expect?

- [ ] Better results on fraud, because it stands out
- [ ] No effect, because examples only teach the format
- [ ] An error, because the labels are uneven
- [x] Too many messages labelled "ok"

> The model copies the pattern it sees, including how often each label appears. Balance the labels.

## You use a model that already reasons before it answers. What does adding "think step by step" usually bring?

- [ ] A large gain on every task
- [x] Little or no gain, and sometimes more delay
- [ ] Shorter and cheaper replies
- [ ] Reasoning that is guaranteed to be correct

> Such a model already works through the steps. Tests in 2025 found almost no benefit from asking. Measure it on your own task before you pay for it.

## The reply is valid JSON and matches your schema. Which problem can remain?

- [ ] A required field is missing
- [ ] The status is a word outside the allowed list
- [ ] The text cannot be parsed
- [x] The order number belongs to another customer

> A schema checks form. Whether a value is true needs a check against your own data.

## Why allow "unknown" in a schema?

- [x] The model need not invent a value that the text does not give
- [ ] The reply gets shorter, which saves tokens
- [ ] JSON requires a default value for each field
- [ ] The schema becomes faster to validate

> If every field must have a value, the model has to make one up when the text does not say.
