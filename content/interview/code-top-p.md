---
question: Pick the next token from a model's raw scores.
round: Coding
difficulty: Hard
---

```python
def sample(logits, temperature, top_p, rng):
    if temperature == 0:
        return int(np.argmax(logits))
    p = softmax(logits / temperature)
    order = np.argsort(-p)
    before = np.cumsum(p[order]) - p[order]
    keep = order[before < top_p]
    return int(rng.choice(keep, p=p[keep] / p[keep].sum()))
```

`before` is the probability of everything ranked higher, so the first token is always kept when `top_p` is above 0. Handle temperature 0 separately, because you cannot divide by it.
