---
question: Split a list of tokens into overlapping chunks.
round: Coding
difficulty: Easy
---

Move forward by `size - overlap`, and stop once a chunk reaches the end.

```python
def chunks(tokens, size, overlap):
    if not 0 <= overlap < size:
        raise ValueError("overlap must be from 0 to size - 1")
    out = []
    for start in range(0, len(tokens), size - overlap):
        out.append(tokens[start:start + size])
        if start + size >= len(tokens):
            break
    return out
```

Without the `break`, the last chunk can be a piece that the one before it already contains. Without the check, an overlap equal to the size gives a step of 0.
