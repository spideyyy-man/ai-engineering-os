---
question: An email assistant reads untrusted messages. How do you contain prompt injection?
round: AI-specific
difficulty: Hard
---

Assume the model can be tricked and limit the damage. Give it read-only access by default, require confirmation to send or delete, and show the exact recipient and content. Do not let content from an email choose where data is sent, including through links or images that load automatically. Filters help as an extra layer, not as the main defence.
