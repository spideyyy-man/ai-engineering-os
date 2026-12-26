---
question: Design a service that runs long agent tasks, some lasting hours.
round: System design
difficulty: Hard
keywords: durable background jobs checkpoint
---

**Key idea**: the agent's state lives in a database, not in the memory of a process.

- **Queue and workers**: a request creates a task and returns its id at once. Workers pick up tasks.
- **Checkpoints**: save every model reply and tool result before the next step. After a crash, another worker continues from there.
- **Side effects**: give each action a unique key, so that a repeat after a crash does not send the same email twice.
- **Limits**: maximum steps, time and money per task, checked by code.
- **Approval**: a risky action pauses the task and frees the worker until a person answers.
- **Isolation**: run generated code in a sandbox without secrets and with restricted network access.
- **Visibility**: a log of every step that the user can follow, and a button to stop.

**Measure** completed tasks, cost per completed task, and how often people correct the result.
