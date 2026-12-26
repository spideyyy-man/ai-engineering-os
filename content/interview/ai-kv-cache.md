---
question: What does the KV cache store, and what does it cost?
round: AI-specific
difficulty: Medium
---

It stores the key and value vectors of every token so far, for each layer. Without it, the model would compute them all again for each new token. The price is memory, which grows with the **length of the text and the number of requests** running together, so it often limits how many users one GPU can serve. Requests with the same beginning can share that part of the cache, which is why fixed instructions belong at the start of a prompt.
