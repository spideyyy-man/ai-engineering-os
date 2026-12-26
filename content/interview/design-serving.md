---
question: Serve an open-weight LLM to thousands of concurrent users.
round: System design
difficulty: Hard
---

- **Continuous batching** adds and removes requests at each step, keeping GPUs busy.
- The **KV cache** is usually the memory limit; paged allocation and prefix sharing help.
- **Quantisation** reduces memory, but check quality with evals.
- Track time to first token and time per output token separately.
- Scale on queue depth, limit each user's rate, and shed load early when full.
