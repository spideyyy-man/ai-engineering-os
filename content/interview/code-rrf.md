---
question: Merge the results of keyword search and vector search.
round: Coding
difficulty: Easy
---

The scores are on different scales, so use the **ranks**. Reciprocal rank fusion adds `1 / (k + rank)` for every list a document appears in.

```python
def fuse(rankings, k=60):
    scores = defaultdict(float)
    for ranking in rankings:
        for rank, doc in enumerate(ranking, start=1):
            scores[doc] += 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)
```

A document that is good in both lists beats one that is first in only one. The constant 60 is a common default that softens the lead of the top ranks.
