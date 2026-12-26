---
question: Merge the results of keyword search and vector search.
round: Coding
difficulty: Easy
---

The scores are on different scales, so use the **ranks**. Reciprocal rank fusion adds `1 / (k + rank)` for every list a document appears in.

```python
from collections import defaultdict

def fuse(rankings, k=60):
    scores = defaultdict(float)
    for ranking in rankings:
        for rank, doc in enumerate(ranking, start=1):
            scores[doc] += 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)
```

A document that ranks well in both lists beats one that is first in only one: ranks 5 and 5 give 0.031, and a single rank 1 gives 0.016. The constant 60 is a common default that softens the lead of the top ranks.
