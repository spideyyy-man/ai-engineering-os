---
question: Explain the bias–variance trade-off.
round: Theory
difficulty: Easy
---

**Bias** is error from a model too simple to capture the pattern. **Variance** is error from being too sensitive to the training sample. High bias shows as poor training and validation scores; high variance shows as a large gap between them. Regularisation and more data reduce variance. Very large neural networks can fit all their training data and still do well on new data, so treat this as a guide and measure. A richer model reduces bias.
