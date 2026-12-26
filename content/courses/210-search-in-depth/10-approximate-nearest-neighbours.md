---
title: Approximate nearest neighbours
minutes: 9
keywords: ANN HNSW IVF inverted file index nprobe efSearch FAISS vector database recall speed nearest neighbors
---

Search by meaning feels instant with a thousand documents. With a hundred million, comparing the query with each of them can take seconds.

**Exact search** compares the query with every stored vector. It never misses, but the work grows with the collection: twice as many vectors, twice as many comparisons. In NumPy, it is two lines:

```python
import numpy as np

docs = np.array([[1.0, 0.0], [0.6, 0.8], [0.0, 1.0]])
query = np.array([0.8, 0.6])
scores = docs @ query            # 0.8, 0.96, 0.6
print(np.argsort(-scores)[:2])   # [1 0]
```

An **approximate** index looks at only a small part of the collection. It is much faster, and sometimes it misses a true neighbour. Two designs are common.

**Inverted file (IVF).** Group the vectors into clusters, each with a centre. For a query, find the nearest centres and search only those clusters. The setting `nprobe` says how many clusters to open.

**HNSW.** Link each vector to some of its neighbours, so that they form a graph. The search walks from point to point, always towards the query. While it walks, it keeps a list of the best candidates so far. The setting `efSearch` is the length of that list. A second setting, `M`, is the number of links per vector. More links help accuracy but use more memory.

A higher `nprobe` or `efSearch` finds more true neighbours and takes longer. You can change both without building the index again. Changing `M` or the number of clusters means a new build.

| | Exact | IVF | HNSW |
|---|---|---|---|
| Misses neighbours | Never | Sometimes | Sometimes |
| Memory beyond the vectors | None | Little | The links |
| Before you can search | Nothing | Find the centres on sample data | Build the graph |
| Setting for each search | None | `nprobe` | `efSearch` |

```check
Your app has 20,000 vectors and gets about five searches a minute. Which index do you start with?
- [ ] HNSW, because it is the fastest
- [ ] IVF, because it needs little memory
- [x] Exact search
- [ ] HNSW with a very high `efSearch`
> Comparing 20,000 vectors takes a computer milliseconds, and nothing is missed. An approximate index would add settings, building time and misses, without a gain that anyone notices.
```

## Worked example

You have 1,000,000 vectors in 4,000 clusters, so about 250 in each. With `nprobe = 16`:

- compare the query with 4,000 centres
- compare it with 16 x 250 = 4,000 vectors
- total: about 8,000 comparisons instead of 1,000,000, or **125 times fewer**

```check
You double `nprobe` from 16 to 32. How does the number of comparisons change?
- [ ] It doubles, to 16,000
- [ ] It stays at 8,000
- [ ] It grows four times, to 32,000
- [x] It grows by half, to 12,000
> The 4,000 comparisons with the centres stay the same. Only the second part doubles, from 4,000 to 8,000.
```

Now see how a miss happens. To keep it simple, each vector is one number:

- cluster A has centre 10 and holds 7, 9 and 14
- cluster B has centre 20 and holds 18, 20 and 22

The query is 15.5. Centre 20 is nearer (4.5 away, against 5.5), so `nprobe = 1` opens only B and returns 18. The true nearest is 14, just across the border. With `nprobe = 2` you find it.

## Measuring the loss

Run some queries with exact search and with the index. If the index returns 9 of the true 10 nearest, its recall is 90%. This tells you how well the index copies exact search. It does **not** tell you whether the results are useful. The last lesson covers that.

## Common mistakes

- Adding an index too early. With a small collection or few searches, exact search may be fast enough. Time it first.
- Keeping the default settings. In FAISS, a popular search library, `nprobe` starts at 1.
- Forgetting memory. HNSW stores its links as well as the vectors.
- Keeping old IVF centres while the data changes. If new documents are very different, build the index again.

## What the research shows

Malkov and Yashunin (2016) designed HNSW so that search time grows roughly with the **logarithm** of the collection size.

The FAISS team published a test on 1 million vectors with 128 numbers each, run with 20 threads. It is some years old, so look at the pattern and not at the times. It counts how often the true nearest neighbour came first:

- `efSearch = 16`: 87.4%, at 0.011 ms per query
- `efSearch = 64`: 97.8%, at 0.033 ms
- `efSearch = 256`: 99.2%, at 0.104 ms

The last step took about three times as long and gained 1.4 points. Your data will give other numbers, but expect a similar curve.

# Objectives

- decide whether you need an approximate index at all
- compute how much work an IVF index saves
- explain a missed neighbour and choose the setting that fixes it

# Exercise

Write `ivfSearch(query, clusters, nprobe)`. To keep it simple, each vector is one number. Each cluster has a `centre` and a list of `items`. Open the `nprobe` clusters with the nearest centres, and return the item in them that is nearest to the query. The opened clusters always hold at least one item, and there are no ties.

```js starter
function ivfSearch(query, clusters, nprobe) {
  // 1. Sort the clusters by the distance of their centre
  // 2. Search only the first nprobe clusters
}
```

```js solution
function ivfSearch(query, clusters, nprobe) {
  const distance = (x) => Math.abs(x - query);
  return [...clusters]
    .sort((a, b) => distance(a.centre) - distance(b.centre))
    .slice(0, nprobe)
    .flatMap((cluster) => cluster.items)
    .reduce((best, x) => (distance(x) < distance(best) ? x : best));
}
```

```js checks
ivfSearch(15.5, [{ centre: 10, items: [7, 9, 14] }, { centre: 20, items: [18, 20, 22] }], 1) // => 18
ivfSearch(15.5, [{ centre: 10, items: [7, 9, 14] }, { centre: 20, items: [18, 20, 22] }], 2) // => 14
ivfSearch(8, [{ centre: 30, items: [29, 31] }, { centre: 10, items: [7.5, 12] }], 1) // => 7.5
```

# Hints

- Sort a copy of the clusters by `Math.abs(cluster.centre - query)`, then keep the first `nprobe`.
- Put the items of the opened clusters into one list. `flatMap` does this in one step.
- Go through that list and keep the item with the smallest distance to the query.

# Learn more

- video | [Vector Search & Approximate Nearest Neighbors (ANN)](https://www.youtube.com/watch?v=chz74Mtd1AA&t=302s) | Mustafa Zaki | From 5:02: exact search, then IVF at about 7:00 and HNSW at about 9:00.
- read | [Guidelines to choose an index](https://github.com/facebookresearch/faiss/wiki/Guidelines-to-choose-an-index) | FAISS documentation | Which index to use for your size, memory and accuracy.
- read | [Indexing 1M vectors](https://github.com/facebookresearch/faiss/wiki/Indexing-1M-vectors) | FAISS documentation | The speed and recall numbers, under "HNSW benchmarks".
- read | [Approximate nearest neighbor search using HNSW graphs](https://arxiv.org/abs/1603.09320) | Malkov and Yashunin, 2016 | The original HNSW paper.
