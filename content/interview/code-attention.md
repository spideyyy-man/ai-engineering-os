---
question: Implement scaled dot-product attention with a causal mask.
round: Coding
difficulty: Medium
---

```python
def attention(q, k, v):
    n = q.shape[-2]
    scores = q @ k.swapaxes(-1, -2) / np.sqrt(q.shape[-1])
    mask = np.triu(np.ones((n, n), dtype=bool), 1)
    return softmax(np.where(mask, -np.inf, scores)) @ v
```

`softmax` works on the last axis. Mask **before** it, so that each row still sums to 1. Setting weights to 0 afterwards would break that. The division by the square root of the key size keeps the scores from growing with it, which would make softmax almost one-hot.
