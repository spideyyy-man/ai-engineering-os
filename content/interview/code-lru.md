---
question: Design a cache for LLM responses that evicts the least recently used entry.
round: Coding
difficulty: Medium
---

Use a hash map plus a linked list, or Python's `OrderedDict`: move an entry to the end when read, and remove from the front when full. Both operations are O(1).

The key must include the model, the parameters and the full prompt. Discuss expiry, and never share cached answers between users if prompts hold private data.
