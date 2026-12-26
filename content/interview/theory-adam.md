---
question: How does AdamW differ from Adam with L2 regularisation?
round: Theory
difficulty: Hard
---

With L2, the penalty is added to the gradient and then divided by Adam's per-parameter scale, so weights with large gradients are decayed less. **AdamW** applies weight decay directly to the weights, separate from the adaptive step. Decay is then uniform and easier to tune.
