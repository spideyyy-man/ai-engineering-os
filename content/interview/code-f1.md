---
question: Compute the F1 score from two lists of labels.
round: Coding
difficulty: Easy
---

```python
def scores(true, pred):
    tp = sum(t and p for t, p in zip(true, pred))
    precision = tp / sum(pred) if sum(pred) else 0.0
    recall = tp / sum(true) if sum(true) else 0.0
    total = precision + recall
    return precision, recall, 2 * precision * recall / total if total else 0.0
```

The labels are 0 or 1. The interviewer is usually waiting for the divisions by zero: no positive predictions, or no positive labels.
