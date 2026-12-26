---
question: Why do transformers use layer norm rather than batch norm?
round: Theory
difficulty: Medium
---

Batch norm uses statistics across the batch, which are unreliable with small batches and sequences of different lengths, and it behaves differently at inference. **Layer norm** normalises each token on its own, so it does not depend on other examples and works the same in training and generation.
