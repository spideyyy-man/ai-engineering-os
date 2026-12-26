---
question: Design an evaluation pipeline that blocks bad prompt changes.
round: System design
difficulty: Hard
---

Store prompts in version control. On each change, run a fixed set covering common, difficult and past-failure cases. Grade with code where possible and calibrated model graders elsewhere. Compare with the current version, repeat runs to measure noise, and block only on differences larger than that noise. After merging, release to a small share of traffic and watch real outcomes.
