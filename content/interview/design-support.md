---
question: Design a question-answering bot over a company's internal documents.
round: System design
difficulty: Medium
---

- **Clarify**: number of documents, update rate, who may see what, target latency.
- **Ingest**: parse, chunk by structure, embed, store with metadata and access rights.
- **Query**: filter by the user's permissions first, then hybrid search, rerank and generate with citations.
- **Quality**: a labelled question set, recall@k and faithfulness.
- **Failure**: say "not found" when retrieval is weak.

Permissions are the point many candidates miss. Filter in retrieval, not in the prompt.
