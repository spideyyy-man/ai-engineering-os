---
question: Design a service that summarises documents of up to 500 pages.
round: System design
difficulty: Easy
---

- **Clarify**: who reads the summary, how long it should be, and whether it may take minutes.
- **Process** in the background: accept the file, return a job ID and show progress.
- **Summarise** by section, then summarise the summaries. If the document fits in one context window, compare that simpler option first.
- **Check**: keep page references so that readers can verify claims, and evaluate for missing and invented facts.
- **Save money**: store results by file hash and settings.
