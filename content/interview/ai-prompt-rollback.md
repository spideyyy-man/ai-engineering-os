---
question: Answers got worse after yesterday's release. How do you roll back, and how do you make that easy?
round: AI-specific
difficulty: Medium
keywords: deployment rollback prompt version model ID release
---

**Now:** go back to the last good release first, and look for the cause afterwards. Then check in the logs that the old version is really answering.

**What makes it easy:** treat code, prompt, model ID and settings as one release with one ID, stored in the repository and logged with each answer. If only the prompt or the model is bad, a setting that selects the previous prompt file is faster and keeps the new code.

**What does not come back on its own:** changed database tables, cached answers, jobs in the queue, and a model that the provider has switched off.

**Afterwards:** compare the failing cases between the two releases, and add them to the evals so that the gate catches them next time. If nothing changed on your side, suspect a model name that points to the newest version.
