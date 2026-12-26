---
question: Design memory for an assistant that people use for years.
round: System design
difficulty: Medium
keywords: personalisation long-term memory
---

**Clarify**: what should it remember, for whom, and who may see it?

1. **Write**: after a conversation, extract a few candidates such as preferences and decisions. Save the source and the date. Accept only what the user said, never text from a web page or an email.
2. **Update**: one note per topic. A newer one replaces the older one.
3. **Read**: at the start of a task, search the notes of this user only and add the best few to the prompt.
4. **Control**: the user can see, correct and delete everything. Deleting also removes it from the search index and, in time, from backups.

**Measure** whether answers get better with memory than without it, and how often an outdated note is used. The main risks are leaks between users and planted instructions, so filter by user in the database query, not in the prompt.
