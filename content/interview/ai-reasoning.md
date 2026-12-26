---
question: When would you use a reasoning model, and when not?
round: AI-specific
difficulty: Medium
keywords: thinking tokens reasoning effort
---

A reasoning model writes hidden or visible intermediate steps before its answer. That helps when a problem has **several dependent steps**: maths, code, planning, or checking a long contract.

It costs more tokens and a longer wait, so it is a poor fit for short lookups, simple classification or autocomplete.

How I would decide:

- Compare both on my own evaluation set, with quality, delay and cost next to each other.
- Many models let you set how much they think. Start low and raise it only while the results improve.
- Route by difficulty if only some of the requests are hard.

One caution: the written reasoning is not a reliable explanation of how the model reached its answer. Check the result, not the story.
