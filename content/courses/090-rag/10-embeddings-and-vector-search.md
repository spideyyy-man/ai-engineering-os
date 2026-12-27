---
title: Embeddings and vector search
minutes: 14
keywords: vector database cosine similarity HNSW semantic search
---

A user searches your help pages for "I can't get into my account". The right page is titled "Resetting your password". The two share no important word, so a keyword search misses it. To find it, the search has to compare meaning.

An **embedding** is a list of numbers that represents text so that similar meanings end up close together. An embedding model makes one, usually with several hundred to a few thousand numbers. To search, embed every document once, embed the query, and return the nearest vectors.

Here are four texts with tiny vectors. They are made up by hand, so that you can read them: each number says how much a text is about access, money and trouble. A real model finds its own directions, and nobody can name them. Run the block. Row 0 compares the first text with all four.

```python run
import numpy as np

texts = ["I can't get into my account", "Resetting your password",
         "Paying an invoice", "The payment failed"]
vectors = np.array([[0.9, 0.1, 0.6],    # access, money, trouble
                    [0.9, 0.0, 0.3],
                    [0.1, 0.9, 0.0],
                    [0.1, 0.9, 0.7]])

unit = vectors / np.linalg.norm(vectors, axis=1, keepdims=True)  # length 1
unit @ unit.T   # row i, column j: how similar text i and text j are
```

The password page scores 0.96 with the first text, although they share no word. Now multiply the first row of `vectors` by 100 and run it again. Nothing changes, because only the direction counts. Then turn the 0.6 into 0: the first text moves away from "The payment failed", because trouble was all they shared.

## Measuring closeness

**Cosine similarity** compares the direction of two vectors and ignores their length. 1 means the same direction, 0 means at right angles, and −1 means opposite. In theory 0 stands for "nothing in common". In practice, many models give even unrelated texts a score clearly above 0, so read the scores as a ranking.

## Worked example

The query is `[1, 0]`, and there are two documents:

- A is `[3, 3]`. Its dot product with the query is 3 and its length is about 4.24, so the cosine is about 0.71.
- B is `[0.9, 0.1]`. Its dot product is 0.9 and its length is about 0.91, so the cosine is about 0.99.

A has the larger dot product, but B points in almost the same direction, so cosine ranks B first:

```python run
def search(query, docs, k):
    # Scale every vector to length 1, then a dot product is the cosine
    query = query / np.linalg.norm(query)
    docs = docs / np.linalg.norm(docs, axis=1, keepdims=True)
    scores = docs @ query            # one score per document
    print("cosines", scores.round(2))
    return np.argsort(-scores)[:k]   # positions of the best k

query, docs = np.array([1, 0]), np.array([[3, 3], [0.9, 0.1]])
print("dot products", docs @ query)
print("best first", search(query, docs, 2))
```

Add a third document that beats B, then one that scores below 0.

```check
By mistake, every number in B's vector is multiplied by 100 before it is stored. How does the ranking change?
- [ ] B moves up in both cosine and dot product search
- [x] B moves up in dot product search, and cosine is unaffected
- [ ] B moves up in cosine search, and dot product is unaffected
- [ ] Nothing changes in either, because the direction is the same
> The direction stays the same, so the cosine stays 0.99. The dot product grows from 0.9 to 90 and now beats A's 3. This is why vectors are usually scaled to length 1 before they are stored.
```

```widget
cosine-similarity
```

## Exact or approximate search?

Comparing the query with every vector is **exact** search. It needs one multiplication per number: 5,000 documents with 768 numbers each take about 3.8 million. Time it on your own machine:

```python run
import time

rng = np.random.default_rng(0)
many = rng.standard_normal((5000, 768), dtype=np.float32)

start = time.perf_counter()
best = np.argmax(many @ many[42])   # search for something like document 42
print(f"found {best} in {(time.perf_counter() - start) * 1000:.1f} ms")
print(f"{many.nbytes / 1e6:.0f} MB of vectors")
```

Even in a browser, the first line usually shows tens of milliseconds at most. Change 5000 to 20000 and see how time and memory grow.

With many millions of vectors that becomes too slow, and memory matters as well: 1 million vectors of 1,536 numbers, at 4 bytes each, take about 6 GB. An **approximate** index such as HNSW looks at only a small part of the vectors. It trades a little accuracy for a lot of speed.

| | Exact search | Approximate index (HNSW) |
|---|---|---|
| Finds the true nearest | always | most of the time |
| Speed with millions of vectors | slow | fast |
| Extra work | none | building it, extra memory, settings to tune |
| Good for | up to roughly 100,000 vectors | more than that, or many users at once |

The limits are a rule of thumb. Measure on your own machine.

```check
Your company wiki has 4,000 pages and 20 users. Search feels fine, but a colleague suggests a separate vector database with an HNSW index. What is the best reply?
- [ ] Yes, because exact search gets meaning wrong more often
- [ ] Yes, because embeddings only work with such an index
- [ ] No, because HNSW works only for images
- [x] Not yet, because exact search is fast enough and misses nothing
> At this size a full comparison takes milliseconds and always finds the nearest vectors. The index would add work and could only lower accuracy. How well meaning is captured depends on the embedding model, and the index has no part in it.
```

## Common mistakes

- Mixing embedding models. Vectors from different models cannot be compared, so if you change the model, embed all documents again.
- Forgetting the model's own rules. Some models expect a short prefix or a setting that says whether a text is a query or a document. Read the model card.
- Treating a similarity of 0.8 as "good" everywhere. Typical scores differ between models, so find a cut-off on your own data.
- Forgetting that opposites can be close. "The payment succeeded" and "The payment failed" share a topic, so their vectors are often similar.
- Relying on embeddings for exact codes and names. Lesson 3 adds keyword search for those.

## What the research shows

HNSW, a widely used index, is a graph in several layers. The top layer has few points and long links; the bottom has every point. A search starts at the top, gets close quickly, and refines on the way down (Malkov and Yashunin, 2016).

# Objectives

- compute cosine similarity by hand and rank documents with it
- predict when dot product and cosine rank documents differently
- estimate the memory of a vector collection and choose between exact and approximate search

# Exercise

Write `nearest(query, vectors, k)`. `vectors` is a list of vectors with the same number of values as `query`, and no vector is all zeros. Return the positions (starting at 0) of the `k` vectors with the highest cosine similarity to the query, best first. If two are equally similar, the lower position comes first.

```python starter
import math

def cosine(a, b):
    # Still missing: divide by the length of a and by the length of b
    return math.sumprod(a, b)

def nearest(query, vectors, k):
    ...
```

```python solution
import math

def cosine(a, b):
    return math.sumprod(a, b) / (math.hypot(*a) * math.hypot(*b))

def nearest(query, vectors, k):
    scores = [cosine(query, vector) for vector in vectors]
    return sorted(range(len(vectors)), key=lambda i: scores[i], reverse=True)[:k]
```

```python checks
nearest([1, 0], [[0, 1], [1, 0.1], [1, 1]], 2)  # => [1, 2]
nearest([1, 0], [[3, 3], [0.9, 0.1]], 1)  # => [1]
nearest([1, 1], [[-1, -1], [1, 0], [2, 2]], 3)  # => [2, 1, 0]
nearest([1, 0], [[0, 1], [1, 0], [1, 0]], 2)  # => [1, 2]
```

# Hints

- Finish `cosine` first. `math.sumprod` gives the dot product, and `math.hypot(*a)` gives the length of a vector.
- Sorting the vectors loses their positions, and `vectors.index(...)` finds only the first of two equal vectors. Sort the positions `range(len(vectors))` instead.
- Give `sorted` a `key` that looks up the score of a position, and `reverse=True` for the best first. Equal scores then keep their order. Take the first `k` with `[:k]`.

# Learn more

- video | [Hierarchical Navigable Small Worlds (HNSW) Explained](https://www.youtube.com/watch?v=77QH0Y2PYKg) | DataMListic | How a fast approximate index works, in 8 minutes.
- read | [Approximate nearest neighbor search using HNSW graphs](https://arxiv.org/abs/1603.09320) | Malkov and Yashunin, 2016 | The original HNSW paper.
