---
question: Your model scores 99% offline and fails in production. What do you suspect?
round: Theory
difficulty: Medium
---

**Data leakage** first: the model saw something in training that it does not have in real use.

- Were duplicates, or records of the same person, in both train and test?
- Was any feature created after the outcome, such as a refund date in a fraud model?
- Were scaling or vocabulary computed before the split?

Then check for a different distribution in production, and for features that are computed differently there. A single feature that explains almost everything is a strong hint.
