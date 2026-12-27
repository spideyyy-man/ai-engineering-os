---
title: Approximate nearest neighbours
minutes: 13
keywords: ANN HNSW IVF inverted file index nprobe efSearch FAISS vector database recall speed nearest neighbors
---

Search by meaning feels instant with a thousand documents. With a hundred million, comparing the query with each of them can take seconds.

**Exact search** compares the query with every stored vector. It never misses, but the work grows with the collection: twice as many vectors, twice as many comparisons. In NumPy, it is two lines:

```python run
import numpy as np

docs = np.array([[1.0, 0.0], [0.6, 0.8], [0.0, 1.0]])
query = np.array([0.8, 0.6])

scores = docs @ query            # compares the query with every document
print("best two:", np.argsort(-scores)[:2])
scores
```

An **approximate** index looks at only a small part of the collection. It is much faster, and sometimes it misses a true neighbour. Two designs are common.

**Inverted file (IVF).** Group the vectors into clusters, each with a centre. For a query, find the nearest centres and search only those clusters. The setting `nprobe` says how many clusters to open.

```python run
rng = np.random.default_rng(0)
points, queries = rng.random((4000, 8)), rng.random((200, 8))

def distances(a, b):
    return (a**2).sum(axis=1)[:, None] + (b**2).sum(axis=1) - 2 * a @ b.T

centres = points[:40]                       # real indexes improve these
cluster = distances(points, centres).argmin(axis=1)
truth = distances(queries, points).argmin(axis=1)
order = distances(queries, centres).argsort(axis=1)

for nprobe in (1, 2, 4, 8):
    found = compared = 0
    for q, query in enumerate(queries):
        opened = np.flatnonzero(np.isin(cluster, order[q, :nprobe]))
        best = opened[distances(query[None], points[opened])[0].argmin()]
        found, compared = found + (best == truth[q]), compared + len(opened)
    print(f"nprobe {nprobe}: found {found / 200:.0%}, "
          f"compared {compared / 200:.0f} of {len(points)}")
```

Opening 1 cluster of 40 finds just over half of the true neighbours. Opening 8 finds 98%, with a quarter of the comparisons. Change `nprobe` to 40: it finds everything, and nothing is saved. Then take more, smaller clusters with `points[:200]`.

**HNSW.** Link each vector to some of its neighbours, so that they form a graph. The search walks from point to point, always towards the query. While it walks, it keeps a list of the best candidates so far. The setting `efSearch` is the length of that list. A second setting, `M`, is the number of links per vector. More links help accuracy but use more memory.

Here is the walk alone, on one layer and without a candidate list:

```python run
small, M = points[:400], 6
links = distances(small, small).argsort(axis=1)[:, 1 : M + 1]   # M nearest

def walk(query, at=0):
    path = [at]
    while True:
        nearby = [at, *links[at]]
        best = nearby[distances(query[None], small[nearby])[0].argmin()]
        if best == at:
            return path          # no neighbour is closer: stop
        path.append(at := int(best))

exact = distances(queries, small).argmin(axis=1)
paths = [walk(query) for query in queries]
print("one path:", paths[0], "the nearest is", exact[0])
found = np.mean([path[-1] == e for path, e in zip(paths, exact)])
print(f"found the nearest: {found:.0%} of {len(queries)} queries")
print(f"steps per walk: {np.mean([len(path) for path in paths]):.0f}")
```

The walk takes only a few steps and often stops too early, at a point whose neighbours are all further away. Raise `M` to 12, and the share that arrives grows from 26% to 58%. HNSW repairs the rest in two ways: the candidate list lets it try other routes, and upper layers with long links bring it close first.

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

Write `ivf_search(query, clusters, nprobe)`. To keep it simple, each vector is one number. Each cluster is a dictionary with a `centre` and a list of `items`. Open the `nprobe` clusters with the nearest centres, and return the item in them that is nearest to the query. The opened clusters always hold at least one item, and there are no ties.

```python starter
def ivf_search(query, clusters, nprobe):
    # Exact search: it opens every cluster
    items = [x for cluster in clusters for x in cluster["items"]]
    return min(items, key=lambda x: abs(x - query))
```

```python solution
def ivf_search(query, clusters, nprobe):
    by_centre = sorted(clusters, key=lambda cluster: abs(cluster["centre"] - query))
    items = [x for cluster in by_centre[:nprobe] for x in cluster["items"]]
    return min(items, key=lambda x: abs(x - query))
```

```python checks
ivf_search(15.5, [{"centre": 10, "items": [7, 9, 14]}, {"centre": 20, "items": [18, 20, 22]}], 1)  # => 18
ivf_search(15.5, [{"centre": 10, "items": [7, 9, 14]}, {"centre": 20, "items": [18, 20, 22]}], 2)  # => 14
ivf_search(8, [{"centre": 30, "items": [29, 31]}, {"centre": 10, "items": [7.5, 12]}], 1)  # => 7.5
```

# Hints

- The starter is right for exact search. What has to happen to `clusters` before you collect the items?
- `sorted(clusters, key=…)` returns a new list. The key is the distance of the centre: `abs(cluster["centre"] - query)`.
- Keep the first `nprobe` clusters with a slice, `[:nprobe]`. The rest of the starter can stay as it is.

# Learn more

- video | [Vector Search & Approximate Nearest Neighbors (ANN)](https://www.youtube.com/watch?v=chz74Mtd1AA&t=302s) | Mustafa Zaki | From 5:02: exact search, then IVF at about 7:00 and HNSW at about 9:00.
- read | [Guidelines to choose an index](https://github.com/facebookresearch/faiss/wiki/Guidelines-to-choose-an-index) | FAISS documentation | Which index to use for your size, memory and accuracy.
- read | [Indexing 1M vectors](https://github.com/facebookresearch/faiss/wiki/Indexing-1M-vectors) | FAISS documentation | The speed and recall numbers, under "HNSW benchmarks".
- read | [Approximate nearest neighbor search using HNSW graphs](https://arxiv.org/abs/1603.09320) | Malkov and Yashunin, 2016 | The original HNSW paper.
