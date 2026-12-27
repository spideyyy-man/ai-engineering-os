---
title: Better retrieval and evaluation
minutes: 10
keywords: hybrid search BM25 reranker reciprocal rank fusion recall faithfulness evaluation
---

Your RAG system gives a wrong answer. Is the search to blame, or the model? If you do not know, you will change prompts for a week while the right text never reaches the model. This lesson shows how to measure the two halves separately, and the two most useful ways to improve the search.

## Hybrid search and reranking

Vector search can miss exact terms such as error codes and product names. **BM25** is a classic keyword method: it scores a document by the query words it contains, and rare words count more. **Hybrid search** runs both and combines the results.

A **reranker** then takes the top results, reads the query together with each one, and sorts them again. It is more accurate than comparing two vectors that were made separately, and much slower. So it only sees the best 50 or so.

| Step | Looks at | Good at |
|---|---|---|
| Vector search | all chunks | different words, same meaning |
| Keyword search (BM25) | all chunks | codes, names, exact terms |
| Reranker | the top 50 or so | putting the best few first |

## Worked example

Hybrid search has to combine two rankings whose scores are on different scales. **Reciprocal rank fusion** uses only the positions. Each list adds `1 / (60 + rank)` to a document's score:

- Document A is 1st in vector search and 3rd in keyword search: 1/61 + 1/63, about 0.0323.
- Document B is 2nd in vector search and is not found by keyword search: 1/62, about 0.0161.

A wins, because both methods found it. Run it with the full lists. The array has one row per document and one column per method:

```python run
import numpy as np

vector_search = ["A", "B", "D", "C"]    # best first
keyword_search = ["C", "E", "A"]

def points(ranking, doc):
    return 1 / (60 + ranking.index(doc) + 1) if doc in ranking else 0

docs = sorted({*vector_search, *keyword_search})
parts = np.array([[points(vector_search, doc), points(keyword_search, doc)]
                  for doc in docs])
total = parts.sum(axis=1)

print("fused:", [docs[i] for i in np.argsort(-total)])
(parts * 1000).round(1)   # in thousandths, easier to read
```

B and E are each second in one list, and both lose to C, which is last in vector search but found by both methods. Now add one new document in front of A in `keyword_search`: A and C tie. Add another one and A loses first place.

```check
Document C is 5th in both lists. Document D is 1st in vector search and missing from keyword search. Which one ranks higher after fusion?
- [ ] D, because a first place always beats a fifth
- [x] C, because two fifth places add up to more than one first
- [ ] They tie, because each has one weakness
- [ ] It depends on the similarity scores of the two methods
> C gets 2/65, about 0.031, and D gets 1/61, about 0.016. The 60 makes the difference between ranks small, so agreement between the methods counts more than one top place. The original scores are never used.
```

## Measure the two halves

- **Retrieval**: what share of the relevant chunks is in the top k? This is **recall@k**. If a question needs 2 chunks and 1 of them is in the top 5, recall@5 is 0.5.
- **Generation**: is every claim in the answer supported by the retrieved text? This is **faithfulness**. Read answers yourself first, and only then let a model judge.

Write 30 to 50 real questions with known sources before tuning anything. For each question, note which chunks hold the answer.

Say each of ten questions has one right chunk, and you wrote down the position at which the search returned it:

```python run
position = np.array([1, 2, 7, 1, 14, 3, 22, 9, 4, 70])   # one per question

for k in (1, 5, 10, 20, 50):
    print(f"recall@{k:<3} {(position <= k).mean():.1f}")
```

This search finds 9 of 10 right chunks in the top 50, but only 5 of 10 in the top 5. Pretend a reranker puts every chunk from the top 50 into the first three places: add `position = np.where(position <= 50, 3, position)` before the loop. The question at position 70 stays lost, because a reranker cannot find what the search never returned.

With numbers like these, a fault is easy to locate:

| What you see | Where the fault is | What to try |
|---|---|---|
| The right chunk is not in the top 50 | search | chunking, headings, hybrid search |
| It is in the top 50 but not among the 5 you send | order | a reranker |
| It was sent, but the answer is wrong | generation | the prompt or the model |

```check
You measure recall@50 = 0.96 and recall@5 = 0.58. You send 5 chunks to the model. What do you try first?
- [x] A reranker on the top 50, because the order is the weak part
- [ ] A stricter prompt, because the model ignores its sources
- [ ] Another embedding model, because the search finds too little
- [ ] A larger generator model, because it reasons better
> The right chunk is nearly always found, but in 4 of 10 cases it sits too low to be sent. A reranker works on exactly that. No prompt or model can use text it did not receive.
```

## When to stop

Each part adds delay, cost and something that can break. Start with vector or hybrid search, measure, and add a reranker only if the numbers show that the order is the problem.

## Common mistakes

- Testing only with questions that have an answer. Add some that do not, and check that the system says so.
- Writing test questions with the document's own words. Real users phrase things differently.
- Reporting one score for the whole system. It drops, and nobody can tell why.

## What the research shows

In Anthropic's tests (2024), adding a reranker to hybrid search with explained chunks cut the share of missed chunks in the top 20 from 2.9% to **1.9%**.

Liu et al. (2023) moved the relevant passage around in a long input. Models did best when it was at the **beginning or the end**, and clearly worse when it was in the middle. Newer models may handle this better, so test yours. Sending fewer, better chunks avoids the problem.

# Objectives

- merge two rankings by hand with reciprocal rank fusion
- compute recall@k for a question
- use recall@50, recall@5 and a sample answer to decide what to fix first

# Exercise

Write `recall_at_k(results, relevant, k)`. `results` is the ranked list of document IDs, best first. An ID can appear in it more than once, because several chunks can come from one document. `relevant` lists the IDs that should be found: at least one, each only once. Return the share of `relevant` that appears in the first `k` results, as a number from 0 to 1.

```python starter
def recall_at_k(results, relevant, k):
    # Is this the right number to divide by, and what about repeated IDs?
    hits = [doc for doc in results[:k] if doc in relevant]
    return len(hits) / k
```

```python solution
def recall_at_k(results, relevant, k):
    found = set(results[:k]) & set(relevant)
    return len(found) / len(relevant)
```

```python checks
recall_at_k(["a", "b", "c", "d"], ["a", "d"], 2)  # => 0.5
recall_at_k(["a", "b", "c", "d"], ["a", "d"], 4)  # => 1
recall_at_k(["a", "a", "b"], ["a", "b"], 2)  # => 0.5
recall_at_k(["a", "b"], ["z"], 2)  # => 0
recall_at_k(["a"], ["a", "b"], 5)  # => 0.5
```

# Hints

- Only the first `k` results count, so cut the list first. A slice is safe even if there are fewer than `k`.
- Divide by the number of relevant IDs. Dividing by `k` gives precision, which is a different measure.
- In the third check, "a" is found twice but counts once. Turn both lists into sets, and `&` gives you the IDs that are in both.

# Learn more

- video | [Learn RAG From Scratch](https://www.youtube.com/watch?v=sVcwVQRHIc8&t=1700s) | freeCodeCamp.org | From 28:20: RAG Fusion, which merges several rankings.
- read | [Lost in the Middle](https://arxiv.org/abs/2307.03172) | Liu et al., 2023 | How the position of a fact affects the answer.
- read | [Contextual retrieval in AI systems](https://www.anthropic.com/news/contextual-retrieval) | Anthropic | Hybrid search and reranking measured one after the other.
