---
question: Design content moderation for 10 million posts a day.
round: System design
difficulty: Medium
---

That is about 116 posts a second on average, so plan for peaks several times higher. Use a **cascade**: cheap rules and a small classifier decide the clear cases, a larger model handles uncertain ones, and people review the rest and appeals. Tune thresholds per category, since a missed threat costs more than missed spam. Feed human decisions back as training data and watch for drift.
