---
question: A detector is 95% accurate. It flags a message. Is it probably an attack?
round: Theory
difficulty: Medium
keywords: base rate false positive
---

Not necessarily. It depends on how common attacks are.

Take 10,000 messages of which 10 are attacks, and a detector that is right in 95% of cases either way:

- It catches 9.5 of the 10 attacks.
- It also flags 5% of the 9,990 normal messages, which is 499.5.
- Only `9.5 / 509`, or about **2%**, of flagged messages are attacks.

So look at precision at the real rate, not at accuracy. In practice, use the detector to choose what gets a closer check, not to block.
