---
title: Approximate nearest neighbours
minutes: 12
keywords: ANN HNSW IVF inverted file index nprobe efSearch FAISS vector database recall speed nearest neighbors
---

**Exact search** compares the query with every stored vector. It never misses, but the work grows with the collection: twice as many vectors, twice as many comparisons.

An **approximate** index looks at only a small part of the collection. It is much faster, and sometimes it misses a true neighbour. Two designs are common.

**Inverted file (IVF).** Group the vectors into clusters, each with a centre. For a query, find the nearest centres and search only those clusters. The setting `nprobe` says how many clusters to open.

**HNSW.** Link each vector to some of its neighbours, so that they form a graph. The search walks from point to point, always towards the query. While it walks, it keeps a list of the best candidates so far. The setting `efSearch` is the length of that list. A second setting, `M`, is the number of links per vector. More links help accuracy but use more memory.

A higher `nprobe` or `efSearch` finds more true neighbours and takes longer. You can change both without building the index again.

## Worked example

You have 1,000,000 vectors in 4,000 clusters, so about 250 in each. With `nprobe = 16`:

- compare the query with 4,000 centres
- compare it with 16 x 250 = 4,000 vectors
- total: about 8,000 comparisons instead of 1,000,000, or **125 times fewer**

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

## What the research shows

Malkov and Yashunin (2016) designed HNSW so that search time grows roughly with the **logarithm** of the collection size.

The FAISS team published a test on 1 million vectors, run with 20 threads. It counts how often the true nearest neighbour came first:

- `efSearch = 16`: 87.4%, at 0.011 ms per query
- `efSearch = 64`: 97.8%, at 0.033 ms
- `efSearch = 256`: 99.2%, at 0.104 ms

The last step took about three times as long and gained 1.4 points. Your data will give other numbers, but expect a similar curve.

# Exercise

Write `ivfSearch(query, clusters, nprobe)`. To keep it simple, each vector is one number. Each cluster has a `centre` and a list of `items`. Open the `nprobe` clusters with the nearest centres, and return the item in them that is nearest to the query.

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

# Learn more

- video | [Vector Search & Approximate Nearest Neighbors (ANN)](https://www.youtube.com/watch?v=chz74Mtd1AA&t=302s) | Mustafa Zaki | From 5:02: exact search, then IVF at about 7:00 and HNSW at about 9:00.
- read | [Guidelines to choose an index](https://github.com/facebookresearch/faiss/wiki/Guidelines-to-choose-an-index) | FAISS documentation | Which index to use for your size, memory and accuracy.
- read | [Indexing 1M vectors](https://github.com/facebookresearch/faiss/wiki/Indexing-1M-vectors) | FAISS documentation | The speed and recall numbers, under "HNSW benchmarks".
- read | [Approximate nearest neighbor search using HNSW graphs](https://arxiv.org/abs/1603.09320) | Malkov and Yashunin, 2016 | The original HNSW paper.
