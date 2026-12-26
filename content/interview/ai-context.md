---
question: The context window fits all your documents. Do you still need retrieval?
round: AI-specific
difficulty: Medium
---

Often yes. Every extra token costs money and time on each request, and models can miss facts buried in the middle of long inputs. Retrieval also gives you citations and per-user permissions. For a small, stable set of documents, putting it all in a cached prompt is simpler and may be the better choice.
