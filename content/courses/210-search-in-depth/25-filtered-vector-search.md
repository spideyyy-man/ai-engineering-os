---
title: Filtered vector search
minutes: 13
keywords: metadata filter pre-filtering post-filtering selectivity tenant multitenancy permissions access control HNSW iterative scan pgvector Qdrant payload index ACORN row-level security
---

A customer asks for ten documents and gets none, although they own hundreds. The index worked, and so did the filter. They ran in the wrong order.

Real searches rarely cover the whole collection. They carry conditions: only this customer (the **tenant**), only this year, only what this user may read. An approximate index is built to find the nearest vectors, and it knows nothing about these conditions unless you tell it.

The key number is the filter's **selectivity**: the share of the collection that passes. If 20,000 of 1,000,000 documents belong to a tenant, 2% pass.

## Three places to filter

**Post-filtering** searches first and filters the results. It is simple, and any index can do it. If few documents pass, most of the results are thrown away.

**Pre-filtering** finds the documents that pass, then compares the query with each of them. The result is exact. It is fast when few pass and slow when many do.

**Filtering inside the index** checks the condition during the search. In HNSW, simply ignoring the documents that fail can cut the paths between those that pass, so the search gets stuck. Databases have different answers to this:

- Qdrant adds extra links between documents that share a filter value. You tell it which fields you filter on, and you should do so **before** you load the data.
- pgvector, the vector extension for PostgreSQL, filters after the index scan. With **iterative scans**, it goes back to the index for more candidates until enough pass or a limit is reached.

## Worked example

You have 1,000,000 documents and want the best 10. The index returns 40 candidates, and the filter runs afterwards. Assume that the filter has nothing to do with the topic of the query:

| Filter | Share that passes | Left of 40, on average | Candidates needed for 10, on average |
|---|---|---|---|
| Published this year | 50% | 20 | 20 |
| One large tenant | 10% | 4 | 100 |
| One smaller tenant | 2% | 0.8 | 500 |

For the smaller tenant, how often is nothing left at all? Each candidate fails with a chance of 98%, so all 40 fail with a chance of 0.98^40, or about 45%:

```python run
import numpy as np

rng = np.random.default_rng(0)
share, wanted = 0.02, 10

for candidates in (40, 500, 1000):
    # 10,000 searches: how many candidates pass the filter?
    left = rng.binomial(candidates, share, size=10_000)
    print(f"{candidates:>4} candidates: {left.mean():4.1f} left on average, "
          f"nothing in {(left == 0).mean():.0%}, "
          f"fewer than {wanted} in {(left < wanted).mean():.0%}")
```

Even 500 candidates give 10 only on average, so almost half of the searches still come up short. Set `share` to 0.10 for the large tenant, then to 0.001 for a very small one.

Now try pre-filtering. The tenant has 20,000 documents. Comparing the query with all of them is little work for a computer, and nothing is missed. For the filter that passes 50%, the same method means 500,000 comparisons per search.

```check
You search for 10 results with 40 candidates and post-filtering. A user filters on their own project and sees 3 results, but the project has 5,000 documents. What is the most likely cause?
- [ ] Only 3 documents in the project are similar to the query
- [ ] The embedding model does not know the project
- [x] Only 3 of the 40 candidates belong to the project
- [ ] The index is damaged and has to be built again
> Vector search ranks every document, so a project with 5,000 documents always has a best 10. The other 37 candidates came from other projects and were removed.
```

Real filters are often related to the query. If a tenant sells bicycles and asks about brakes, more of the nearest documents may be theirs. If a user searches old files for a new topic, fewer may pass than the average says. So measure with real queries.

## Choose by how many documents pass

| Situation | Start with |
|---|---|
| Few pass, up to some tens of thousands | Pre-filtering with exact search |
| Most pass | Filtering inside the index, or post-filtering with a longer candidate list |
| A small share of a huge collection, still too many to compare | Filtering inside the index, with a recall test for this filter |
| Almost every query has the same filter, such as the tenant | A separate partition or index for each large tenant |

Many databases choose for you. Qdrant estimates how many documents pass. If their vectors are small enough in total (10,000 KB by default), it compares them all. If not, it searches the graph. For strict combined filters it also offers ACORN, a method that looks past the neighbours that fail. It is off by default.

In pgvector, the choice looks like this:

```sql
-- An ordinary index, so that PostgreSQL can filter first and search exactly
CREATE INDEX ON chunks (tenant_id);

-- For the approximate index: keep scanning until enough rows pass
SET hnsw.iterative_scan = strict_order;

SELECT id FROM chunks
WHERE tenant_id = 42 AND created_at >= '2026-01-01'
ORDER BY embedding <=> $1   -- cosine distance to the query vector
LIMIT 10;
```

PostgreSQL decides which index to use, and `EXPLAIN` shows its choice.

> [!NOTE]
> As of December 2026, pgvector 1.0 turns iterative scans on by default for HNSW. In versions 0.8.x they are off until you set them, and older versions do not have them. By default a scan stops after about 20,000 rows, so a very strict filter can still return too few results.

```check
A filter passes 300 of 5 million documents. Which plan do you try first?
- [x] Find the 300 and compare the query with each
- [ ] Search the graph with a much longer candidate list
- [ ] Take 1,000 candidates, then apply the filter
- [ ] Build a separate graph index for the 300
> 300 comparisons take almost no time and miss nothing. Of 1,000 candidates, only 0.06 would pass on average. A separate index costs memory and upkeep, and 300 vectors do not need one.
```

## Permissions are a security rule

A date filter that fails gives a worse answer. A permission filter that fails shows one customer the data of another. Treat it differently:

- **Take the tenant and the user from the login session** on your server. Never take them from the user's text or from arguments that a model wrote.
- **Filter before the model sees any text.** A prompt that says "do not mention other customers" is not access control.
- **Fail closed.** If the tenant is missing, return nothing. Never drop the filter because there were too few results.
- **Cover every path**: keyword search, rescoring, caches and the "similar documents" button.
- **Update permissions quickly.** If the index holds a copy of the access rights, a user who lost access can still find the document until that copy changes.

PostgreSQL can enforce such a rule for every query with **row-level security**. It makes the results safe, but it is still a filter, so the index can still return too few.

```check
To avoid empty pages, a developer adds a rule: if fewer than 3 results are left, search again without filters. What do you change?
- [ ] Nothing, because the second search is rare
- [ ] Tell the model to ignore documents from other tenants
- [ ] Raise the limit from 3 to 10 results
- [x] Relax the date filter only, and always keep the tenant filter
> A date is a preference and can be relaxed. The tenant is an access rule. Small tenants have few results most often, so this rule would show them other customers' data regularly.
```

## Common mistakes

- Testing recall without filters. Test each common filter against exact search with the same filter, and test the smallest tenants separately.
- Reporting only the number of searches. Also log how many results came back, and look for searches that return fewer than you asked for.
- Making an index for every value of every filter. Each one costs memory and slows down writing.
- Adding filter fields in Qdrant after the data is loaded. The extra links are made when the graph is built, so it has to be built again.

## What the research shows

Patel et al. (2024) introduced ACORN, which builds a denser HNSW graph and walks only through the documents that pass. At the same recall, they report **2 to 1,000 times** as many searches per second as earlier methods, depending on the dataset and the filter. That wide range is the lesson: the filter decides which method is fast.

# Objectives

- compute how many results a filter leaves from a list of candidates
- choose where to filter from the number of documents that pass
- find out why a filtered search returns too few results
- spot a search path that breaks a permission rule

# Exercise

Write `filtered_search(docs, tenant, k, batch, exact_limit)`. Each document is a dictionary with an `id`, a `score` (higher is better, no ties) and usually a `tenant`. Return `{"ids": …, "read": …}`: the ids of the tenant's best `k` documents, best first, and how many documents you scored.

- If `tenant` is `None`, the login is missing. Return no ids and 0 for `"read"`, even if some documents have no tenant. Only `None` means missing: a tenant can have the number 0.
- If the tenant has at most `exact_limit` documents, score only those. `"read"` is their number.
- Otherwise copy an iterative scan. Rank all documents by score and read them `batch` at a time. After each batch, stop if at least `k` of the documents read so far belong to the tenant, or if none are left. `"read"` counts all documents in the batches you read, including those of other tenants. The last batch can be shorter.

`k` and `batch` are at least 1. Do not change `docs`.

```python starter
def filtered_search(docs, tenant, k, batch, exact_limit):
    # Post-filtering: one batch, then the filter
    ranked = sorted(docs, key=lambda d: d["score"], reverse=True)
    rows = ranked[:batch]
    ids = [d["id"] for d in rows if d.get("tenant") == tenant]
    return {"ids": ids[:k], "read": len(rows)}
```

```python solution
from itertools import batched

def filtered_search(docs, tenant, k, batch, exact_limit):
    if tenant is None:
        return {"ids": [], "read": 0}

    def own_ids(rows):
        return [d["id"] for d in rows if d.get("tenant") == tenant]

    ranked = sorted(docs, key=lambda d: d["score"], reverse=True)
    own = own_ids(ranked)
    if len(own) <= exact_limit:
        return {"ids": own[:k], "read": len(own)}

    ids, read = [], 0
    for rows in batched(ranked, batch):
        ids += own_ids(rows)
        read += len(rows)
        if len(ids) >= k:
            break
    return {"ids": ids[:k], "read": read}
```

```python checks
filtered_search([{"id": 1, "tenant": "a", "score": 0.9}, {"id": 2, "tenant": "a", "score": 0.8}, {"id": 3, "tenant": "b", "score": 0.7}, {"id": 4, "tenant": "a", "score": 0.6}, {"id": 5, "tenant": "b", "score": 0.5}], "b", 2, 2, 2)  # => {"ids": [3, 5], "read": 2}
filtered_search([{"id": 1, "tenant": "a", "score": 0.9}, {"id": 2, "tenant": "a", "score": 0.8}, {"id": 3, "tenant": "b", "score": 0.7}, {"id": 4, "tenant": "a", "score": 0.6}, {"id": 5, "tenant": "b", "score": 0.5}], "b", 1, 2, 1)  # => {"ids": [3], "read": 4}
filtered_search([{"id": 1, "tenant": "a", "score": 0.9}, {"id": 2, "tenant": "a", "score": 0.8}, {"id": 3, "tenant": "b", "score": 0.7}, {"id": 4, "tenant": "a", "score": 0.6}, {"id": 5, "tenant": "b", "score": 0.5}], "b", 3, 2, 0)  # => {"ids": [3, 5], "read": 5}
filtered_search([{"id": 1, "score": 0.9}, {"id": 2, "tenant": "a", "score": 0.8}], None, 1, 2, 5)  # => {"ids": [], "read": 0}
filtered_search([{"id": 1, "score": 0.9}, {"id": 2, "tenant": 0, "score": 0.8}, {"id": 3, "tenant": 7, "score": 0.7}], 0, 1, 2, 5)  # => {"ids": [2], "read": 1}
filtered_search([{"id": 1, "tenant": "a", "score": 0.2}, {"id": 2, "tenant": "a", "score": 0.8}], "c", 1, 2, 5)  # => {"ids": [], "read": 0}
```

# Hints

- Handle the missing tenant first, with `tenant is None`. `d.get("tenant")` gives `None` for a document without a tenant, which would match a missing login. `not tenant` would also turn away tenant 0.
- Collect the tenant's documents and compare their number with `exact_limit`. That decides between the two plans.
- For the scan, `itertools.batched(ranked, batch)` gives you one batch after another, and the last one can be shorter. Keep the matches, add the length of the batch to `read`, and stop when you have `k`.

# Learn more

- video | [Combine Search and Filtering with Filterable HNSW](https://www.youtube.com/watch?v=VJVHU47IAik) | Qdrant | How one database filters inside the graph. Part of its free course.
- read | [Filtering in Vector Search: When to Use What](https://qdrant.tech/documentation/search-design/vector-search-filtering/) | Qdrant documentation | How the database chooses a plan, and when to turn on ACORN.
- read | [pgvector](https://github.com/pgvector/pgvector/blob/master/README.md) | pgvector documentation | Read "Filtering" and "Iterative Index Scans", and the notes for version 1.0.
- read | [Vector and Embedding Weaknesses](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/) | OWASP, 2025 | Data leaks between tenants and how to prevent them.
- read | [ACORN: Performant and Predicate-Agnostic Search](https://arxiv.org/abs/2403.04871) | Patel et al., 2024 | The paper behind the method.
