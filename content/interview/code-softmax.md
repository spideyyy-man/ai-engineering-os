---
question: Implement softmax so that it does not overflow.
round: Coding
difficulty: Easy
---

Subtract the maximum first. The result is the same, and the largest exponent becomes 0.

```python
def softmax(x):
    e = np.exp(x - x.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)
```
