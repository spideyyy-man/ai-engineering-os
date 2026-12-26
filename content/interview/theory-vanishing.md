---
question: Why do gradients vanish in deep networks, and what fixes it?
round: Theory
difficulty: Hard
---

Backpropagation multiplies one factor per layer. If the factors are mostly below 1, the product shrinks exponentially: `0.9 ** 50` is about 0.005. Sigmoid makes this worse, because its slope is at most 0.25.

The fixes work together: **residual connections** give the gradient a direct path, **normalisation** keeps values in a healthy range, ReLU-like activations have a slope of 1 for positive inputs, and careful **initialisation** starts the factors near 1.
