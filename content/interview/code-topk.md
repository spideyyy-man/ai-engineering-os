---
question: Return the k documents most similar to a query vector.
round: Coding
difficulty: Easy
---

Normalise once, so cosine similarity is a dot product. `argpartition` avoids sorting everything.

```python
scores = docs @ query
top = np.argpartition(-scores, k - 1)[:k]
top = top[np.argsort(-scores[top])]
```

This is O(n + k log k) after scoring. Mention what happens when k is larger than n.
