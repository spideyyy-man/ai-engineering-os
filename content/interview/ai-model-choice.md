---
question: How do you choose between a small and a large model?
round: AI-specific
difficulty: Medium
---

Start from the evaluation set, not from a leaderboard. Find out whether the task is possible with a strong model, then move to smaller ones until quality drops below what you need. Compare **cost per successful task**, since a cheap model that needs retries may not be cheap. Another option is routing: a small model handles the easy requests and passes the rest on. Routing adds a part that can also be wrong, so test it as well.
