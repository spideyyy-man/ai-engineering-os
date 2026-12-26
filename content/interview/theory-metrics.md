---
question: When is accuracy a bad metric?
round: Theory
difficulty: Easy
---

When classes are imbalanced. If 1% of payments are fraud, always answering "not fraud" is 99% accurate and useless. Use **precision** (how many flags were right) and **recall** (how many frauds were found), and choose the balance from the cost of each mistake.
