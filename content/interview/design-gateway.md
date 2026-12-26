---
question: Twenty teams call LLM providers directly. Design a shared gateway.
round: System design
difficulty: Medium
---

The gateway gives one place for **keys**, **limits** and **logs**.

- Give each team its own credentials, budget and rate limit. Provider keys stay in the gateway.
- Record tokens, cost, latency and errors per team. Decide with care whether prompts are stored, because they can hold personal data.
- Use timeouts, limited retries with jitter, and a fallback model that has passed the team's own evals.
- Stream answers through without collecting them first.

It is a single point of failure, so run several copies and keep the logic thin.
