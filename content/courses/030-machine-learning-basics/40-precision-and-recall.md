---
title: Precision and recall
minutes: 13
keywords: confusion matrix F1 score accuracy threshold imbalanced classes false positive false negative classification metrics
---

A bank has 1,000 payments, and 20 of them are fraud. A program that always answers "not fraud" is right 980 times. Its accuracy is 98%, and it is useless. When the thing you look for is rare, you need better questions than "how often is it right?".

## The confusion matrix

A yes-or-no model can be right in two ways and wrong in two ways. "Positive" means the thing you look for, here fraud. A **confusion matrix** counts all four. Here is a real attempt at the 1,000 payments:

| | Flagged as fraud | Not flagged |
|---|---|---|
| **Fraud** (20) | 15 true positives (TP) | 5 false negatives (FN) |
| **Not fraud** (980) | 15 false positives (FP) | 965 true negatives (TN) |

The second word is what the model said, and the first word is whether that was correct. A false negative is a fraud that the model missed.

Its accuracy is (15 + 965) / 1,000 = 98%, the same as the useless program. The 965 easy cases hide everything interesting.

## Two better questions

- **Precision**: of the payments we flagged, how many were fraud? `TP / (TP + FP)` = 15 / 30 = **50%**.
- **Recall**: of the frauds, how many did we flag? `TP / (TP + FN)` = 15 / 20 = **75%**.

Neither one uses the true negatives, so the large easy group cannot hide the errors.

Each one alone is easy to cheat. Flag everything, and recall is 100%. Flag only the single most obvious case, and precision is probably 100%. Always report both.

```check
Your spam filter puts messages in a folder that nobody ever opens. Users complain that real messages go missing. Which number shows this problem?
- [ ] Recall, because messages are being missed
- [ ] Accuracy, because every wrong decision counts
- [x] Precision, because some flagged messages are not spam
- [ ] The false negatives, because the messages were lost
> "Positive" is spam here. A real message in the spam folder is a false positive, and those lower precision. A false negative would be spam that reaches the inbox. It is easy to mix up "missed by the user" with "missed by the filter".
```

## One number: F1

To compare many models, one number is handy. **F1** combines both:

`F1 = 2 x precision x recall / (precision + recall)`

For our model: 2 x 0.5 x 0.75 / 1.25 = **0.6**.

F1 stays close to the *lower* of the two. With a precision of 1.0 and a recall of 0.02, the plain average is 0.51, which sounds acceptable. F1 is 0.04, which tells the truth.

F1 treats precision and recall as equally important. In real projects they rarely are, so use F1 to compare models and costs to make the final decision.

## Choosing a threshold

Most models give a score, not a yes or no. You choose the **threshold**: every score at or above it is flagged. Libraries often use 0.5, and nothing says that 0.5 is right for you.

Ten cases, sorted by score. Four are positive:

| Score | 0.95 | 0.9 | 0.8 | 0.7 | 0.6 | 0.5 | 0.3 | 0.2 | 0.1 | 0.05 |
|---|---|---|---|---|---|---|---|---|---|---|
| Positive? | yes | yes | no | yes | no | no | yes | no | no | no |

The same model gives very different results:

| Threshold | Flagged | Precision | Recall | F1 |
|---|---|---|---|---|
| 0.85 | 2 | 2 / 2 = 1.00 | 2 / 4 = 0.50 | 0.67 |
| 0.65 | 4 | 3 / 4 = 0.75 | 3 / 4 = 0.75 | 0.75 |
| 0.25 | 7 | 4 / 7 = 0.57 | 4 / 4 = 1.00 | 0.73 |

A lower threshold catches more and gives more false alarms. To choose, put a price on each error. Say a missed case costs €100 and a false alarm €5:

- 0.85: 2 missed and 0 false alarms, €200.
- 0.65: 1 missed and 1 false alarm, €105.
- 0.25: 0 missed and 3 false alarms, €15.

The lowest threshold wins, although its F1 is not the best. If a false alarm cost €100 and a missed case €5, the order would turn around: €10, €105 and €300.

> [!WARNING]
> Choose the threshold on the validation set, never on the test set. It is a setting like any other.

```check
You raise the threshold from 0.5 to 0.7 on the same data. What is certain?
- [ ] Precision goes up, and recall goes down
- [x] Recall does not go up
- [ ] Precision does not go down
- [ ] F1 goes down
> Fewer cases are flagged, so you cannot catch more positives than before. Precision usually rises, but it can fall: if every newly dropped case was a real positive, you lose hits and keep all the false alarms. F1 can move either way.
```

## In code

```python
from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score

labels = [1, 1, 0, 1, 0, 0, 1, 0, 0, 0]
scores = [0.95, 0.9, 0.8, 0.7, 0.6, 0.5, 0.3, 0.2, 0.1, 0.05]
flagged = [int(s >= 0.65) for s in scores]

print(confusion_matrix(labels, flagged))   # [[5 1] [1 3]]
print(precision_score(labels, flagged), recall_score(labels, flagged), f1_score(labels, flagged))
# 0.75 0.75 0.75
```

scikit-learn puts class 0 first, so its matrix starts with the true negatives. Check the order before you read one.

## Common mistakes

- **Reporting accuracy for a rare class.** Compare with the program that always gives the most common answer. If you cannot beat it, the model adds nothing.
- **Testing on balanced data.** If half of your test cases are fraud and in real life 2% are, the precision you measure is far too high. Keep the real share in the test set.
- **Trusting a recall based on a handful of cases.** With 20 frauds, one more or less changes the recall by 5 points.
- **Forgetting the empty case.** If nothing is flagged, precision is 0 / 0. Decide what your code should return.

If both classes are about equally common and both errors cost the same, plain accuracy is fine and easier to explain.

# Objectives

- fill in a confusion matrix and compute precision, recall and F1
- explain why a model with 98% accuracy can be useless
- choose a threshold from the cost of each kind of error

# Exercise

Write `evaluate(labels, scores, threshold)`. `labels` holds 1 for positive and 0 for negative, and `scores` holds the model's score for the same cases. A case is flagged if its score is **at or above** the threshold. Return a dict with the keys `"precision"`, `"recall"` and `"f1"`, without rounding. Wherever you would divide by 0, use 0 as the result.

```python starter
def evaluate(labels, scores, threshold):
    tp = fp = fn = 0
    # Count the three, then compute the results
    return {"precision": 0, "recall": 0, "f1": 0}
```

```python solution
def ratio(part, whole):
    return part / whole if whole else 0


def evaluate(labels, scores, threshold):
    tp = fp = fn = 0
    for label, score in zip(labels, scores):
        match score >= threshold, label:
            case True, 1:
                tp += 1
            case True, 0:
                fp += 1
            case False, 1:
                fn += 1
    precision = ratio(tp, tp + fp)
    recall = ratio(tp, tp + fn)
    return {
        "precision": precision,
        "recall": recall,
        "f1": ratio(2 * precision * recall, precision + recall),
    }
```

```python checks
evaluate([1, 1, 0, 1, 0, 0, 1, 0, 0, 0], [0.95, 0.9, 0.8, 0.7, 0.6, 0.5, 0.3, 0.2, 0.1, 0.05], 0.25)  # => {"precision": 4 / 7, "recall": 1, "f1": 8 / 11}
evaluate([1, 0, 0, 0], [0.9, 0.5, 0.2, 0.1], 0.5)  # => {"precision": 0.5, "recall": 1, "f1": 2 / 3}
evaluate([1, 0], [0.4, 0.3], 0.9)  # => {"precision": 0, "recall": 0, "f1": 0}
evaluate([0, 0], [0.8, 0.1], 0.5)  # => {"precision": 0, "recall": 0, "f1": 0}
```

# Hints

- Go through `zip(labels, scores)`. For each case, two questions decide where it goes: was it flagged, and is its label 1? You do not need the true negatives.
- Precision divides by everything you flagged. Recall divides by everything that is really positive.
- Three divisions can hit 0, and Python raises a `ZeroDivisionError` for each. A small helper that takes the two numbers and returns 0 when the second one is 0 handles them all.

# Learn more

- video | [Machine Learning Fundamentals: The Confusion Matrix](https://www.youtube.com/watch?v=Kdsp6soqA7o) | StatQuest | The four counts, built up slowly with an example of two models.
- read | [Thresholds and the confusion matrix](https://developers.google.com/machine-learning/crash-course/classification/thresholding) | Google Machine Learning Crash Course | What changes when you move the threshold.
- read | [Accuracy, recall, precision, and related metrics](https://developers.google.com/machine-learning/crash-course/classification/accuracy) | Google Machine Learning Crash Course | The formulas, and when to use which number.
