---
question: Design a cache for LLM responses that evicts the least recently used entry.
round: Coding
difficulty: Medium
---

Use a hash map plus a linked list, or Python's `OrderedDict`: move an entry to the end when read, and remove from the front when full. Both operations are O(1).

```python
from collections import OrderedDict

class LRUCache:
    def __init__(self, size):
        self.size, self.data = size, OrderedDict()

    def get(self, key):
        if key not in self.data:
            return None
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.size:
            self.data.popitem(last=False)
```

The key must include the model, the parameters and the full prompt. Discuss expiry, and never share cached answers between users if prompts hold private data.
