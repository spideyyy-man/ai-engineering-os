---
question: Write one training step of byte-pair encoding.
round: Coding
difficulty: Medium
---

Count the neighbouring pairs, then replace the most frequent one everywhere.

```python
from collections import Counter

def merge_step(tokens):
    pairs = Counter(zip(tokens, tokens[1:]))
    if not pairs:
        return tokens
    best = max(pairs, key=pairs.get)
    out, i = [], 0
    while i < len(tokens):
        if tuple(tokens[i:i + 2]) == best:
            out.append(tokens[i] + tokens[i + 1])
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out
```

Each step is O(n). Real tokenizers update the counts instead of counting again, and do not merge across word boundaries.
