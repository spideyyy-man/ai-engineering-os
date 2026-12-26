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

Mask **before** softmax, so the rest of the row still sums to 1.
