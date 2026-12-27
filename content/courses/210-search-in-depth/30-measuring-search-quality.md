---
title: Measuring search quality
minutes: 10
keywords: MRR mean reciprocal rank nDCG DCG recall@k relevance judgements judgments qrels pooling test collection
---

You change the embedding model, try three searches, and it looks better. Next week, users complain about searches you did not try. A small judged set and the right number would have shown it.

To compare two search systems, you need queries, documents, and **judgements** that say which documents are relevant to each query. Then choose a number that fits your product:

- **Recall@k**: what share of the relevant documents is in the first k?
- **MRR** (mean reciprocal rank): for each query, take 1 divided by the position of the first relevant result, then average.
- **nDCG@k** (normalised discounted cumulative gain): uses grades, such as 0 (useless) to 3 (perfect), and rewards good documents near the top.

| | Does order matter? | Needs | Suits |
|---|---|---|---|
| Recall@k | Not inside the k | Relevant or not | RAG, where the model reads all k |
| MRR | Only for the first relevant result | Relevant or not | Users who need one good result |
| nDCG@k | Yes, for all k | Grades | Result pages that people read from the top |

## Worked example

**MRR.** The first relevant result is at position 1 for one query and position 3 for another. A third query finds nothing, which counts as 0. MRR is (1 + 1/3 + 0) / 3 = **0.44**.

```python run
import numpy as np

# Position of the one relevant document for each query. inf: not found
position = np.array([1, 3, np.inf])

print("MRR:", (1 / position).mean().round(2))
for k in (1, 3, 10):
    print(f"recall@{k}:", (position <= k).mean().round(2))
```

Move the second document from 3 to 9, and MRR falls while recall@10 stays the same. Then compare `[2, 2, 2]` with `[1, 1, np.inf]`: MRR prefers the second, and recall@10 prefers the first.

```check
Each query has one relevant document. The old system always puts it at position 2. The new one puts it at position 1 for half of the queries and misses it for the rest. What do the numbers say?
- [ ] MRR and recall@10 both go up
- [ ] MRR goes up and recall@10 stays the same
- [x] MRR stays the same and recall@10 falls by half
- [ ] MRR and recall@10 both fall by half
> MRR is 1/2 before, and (1 + 0) / 2 = 1/2 after. Recall@10 falls from 100% to 50%. For RAG, that is a serious loss which MRR alone would hide.
```

**nDCG.** Divide each grade by `log2(position + 1)`. The divisors for the first three positions are 1, 1.585 and 2. Add the results to get the DCG. Then divide by the DCG of the best possible order.

```python run
def dcg(grades):
    weights = 1 / np.log2(np.arange(len(grades)) + 2)
    return (np.array(grades) * weights).sum()

best = dcg([3, 1, 0])
for name, grades in {"X": [1, 0, 3], "Y": [3, 0, 1]}.items():
    print(f"{name}: DCG {dcg(grades):.2f} / {best:.2f} = {dcg(grades) / best:.2f}")

(1 / np.log2(np.arange(10) + 2)).round(2)   # what each position counts
```

The strip shows the weights: the first place counts fully, the tenth less than a third. System X puts the perfect document third, and Y puts it first. If any grade above 0 counts as relevant, both have a recall@3 of 100% and a reciprocal rank of 1. Only nDCG shows that Y is better.

```check
System Z returns the same three documents with the grades 0, 3, 1. How does it compare with X, which returned 1, 0, 3?
- [x] Slightly worse than X
- [ ] Better than X, because grade 3 comes earlier
- [ ] The same, because the grades are the same
- [ ] It cannot be compared without more queries
> DCG is 0 + 3/1.585 + 1/2 = 2.39, just below the 2.5 of X. An empty first place costs a lot, because position 1 has the full weight. For these two orders the numbers are close, so do not read much into the difference.
```

## Building a judged set

1. Collect about 50 real queries. A standard textbook gives 50 as a rule of thumb for the minimum.
2. Write down what each user wanted. A document is relevant if it meets that need, not because it repeats the words.
3. Run every system you want to compare, and put their top 10 results into one **pool**.
4. Hide which system found each document, then grade the pool with written rules.
5. Tune on one part of the queries. Report the score on the other part.

## Common mistakes

- Working out the best order from the returned results only. Use all judged documents, or a system that missed the best one can still score 1.
- Comparing nDCG from two tools without checking the formula. Some use `2^grade - 1` in place of the grade.
- Reading only the average. Look at the queries that got worse.

## What the research shows

A document that nobody judged usually counts as irrelevant. This punishes new kinds of search. The BEIR authors (2021) judged 980 missing query and document pairs in one dataset. The nDCG@10 of a vector search system, ANCE, rose from **0.654 to 0.735**. Keyword search (BM25) moved only from **0.656 to 0.668**. Before, the two looked almost equal. Afterwards, vector search was clearly ahead.

# Objectives

- choose recall@k, MRR or nDCG for a product
- compute all three by hand for a short result list
- build a judged set that treats new search methods fairly

# Exercise

Write `ndcg(results, grades, k)`. `results` is the ranked list of document IDs, and `grades` is a dictionary from each judged ID to its grade. A document without a grade counts as 0. Take the best order from **all** judged documents, also cut to the first `k`. Divide each grade by `log2(position + 1)`, with positions from 1. Round to 2 decimals, and return 0 if no document has a grade above 0.

```python starter
from math import log2

def ndcg(results, grades, k):
    # DCG: add grade / log2(position + 1) for the first k
    # Then divide by the DCG of the best possible order
    ...
```

```python solution
from math import log2

def ndcg(results, grades, k):
    def dcg(ranked):
        return sum(grade / log2(position + 1) for position, grade in enumerate(ranked[:k], start=1))

    best = dcg(sorted(grades.values(), reverse=True))
    if best == 0:
        return 0
    return round(dcg([grades.get(doc, 0) for doc in results]) / best, 2)
```

```python checks
ndcg(["b", "c", "a"], {"a": 3, "b": 1, "c": 0}, 3)  # => 0.69
ndcg(["a", "c", "b"], {"a": 3, "b": 1, "c": 0}, 3)  # => 0.96
ndcg(["b", "x"], {"a": 3, "b": 1}, 2)  # => 0.28
ndcg(["a"], {"a": 0}, 1)  # => 0
```

# Hints

- Write one helper that takes a list of grades and returns its DCG for the first `k`. You need it twice.
- For the actual DCG, turn each result into its grade with `grades.get(doc, 0)`, because `grades[doc]` raises a `KeyError` for a document that nobody judged. For the best one, sort all grades from high to low.
- `enumerate(ranked[:k], start=1)` gives positions from 1, so the divisor is `log2(position + 1)`. Check that the best DCG is above 0 before you divide.

# Learn more

- video | [Evaluation Measures for Search and Recommender Systems](https://www.youtube.com/watch?v=BD9TkvEsKwM&t=368s) | James Briggs | From 6:08: recall@k, then MRR at about 10:15 and nDCG at about 19:30, with Python.
- read | [Information retrieval system evaluation](https://web.archive.org/web/20240413222233/https://nlp.stanford.edu/IR-book/html/htmledition/information-retrieval-system-evaluation-1.html) | Manning, Raghavan and Schütze, 2008 | A short textbook section on test collections. This is an archived copy.
- read | [BEIR: A Heterogeneous Benchmark for Zero-shot Evaluation of Information Retrieval Models](https://arxiv.org/abs/2104.08663) | Thakur et al., 2021 | Section 6 has the study of missing judgements.
