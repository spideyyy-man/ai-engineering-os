---
question: Return the k documents most similar to a query vector.
round: Coding
difficulty: Easy
---

Normalise all vectors to length 1 beforehand, so cosine similarity is a dot product. `argpartition` avoids sorting everything.

```python
scores = docs @ query
top = np.argpartition(-scores, k - 1)[:k]
top = top[np.argsort(-scores[top])]
```

This is O(n + k log k) after scoring. If k is larger than n, `argpartition` raises an error, so start with `k = min(k, len(docs))`.
