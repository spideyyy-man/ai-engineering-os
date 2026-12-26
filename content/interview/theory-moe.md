---
question: What is a mixture-of-experts model, and why build one?
round: Theory
difficulty: Hard
keywords: MoE experts router sparse
---

In each such layer, there are many feed-forward networks, the **experts**. A small router picks a few of them for every token, and the rest do no work.

- **Gain**: the model stores a lot of knowledge, but each token costs only as much as a much smaller model. DeepSeek-V3 has 671 billion parameters and uses 37 billion per token.
- **Cost**: all experts must still be in memory, so the hardware has to be large.
- **Difficulty**: the router may favour a few experts, so training needs a way to balance the load. Serving is harder too, because tokens in one batch need different experts.
