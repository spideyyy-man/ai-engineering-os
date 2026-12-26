---
question: Design search for a shop with 5 million products.
round: System design
difficulty: Medium
---

- **Retrieve** with keyword and vector search together. Exact names and codes need keywords; "warm shoes for rain" needs meaning.
- **Filter** by stock, price and region inside the search, not after it. Otherwise a page of 20 results can end up with 3.
- **Rerank** the best 100 or so with a model that also uses popularity and margin.
- **Update** price and stock quickly, but compute a new embedding only when the text changes.
- **Measure** offline with judged queries, and online with an A/B test on purchases rather than clicks alone.
