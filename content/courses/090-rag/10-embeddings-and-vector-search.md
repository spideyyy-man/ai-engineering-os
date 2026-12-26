---
title: Embeddings and vector search
minutes: 10
keywords: vector database cosine similarity HNSW semantic search
---

An **embedding** is a list of numbers that represents text so that similar meanings end up close together. **Cosine similarity** compares the direction of two vectors: 1 means the same direction, 0 means at right angles (nothing in common) and −1 means opposite.

To search, embed every document once, embed the query, and return the nearest vectors. With millions of vectors, an **approximate** index such as HNSW trades a little accuracy for a lot of speed.

Use the same embedding model for documents and queries. Vectors from different models cannot be compared.

## Worked example

The query is `[1, 0]`, and there are two documents:

- A is `[3, 3]`. Its dot product with the query is 3 and its length is about 4.24, so the cosine is about 0.71.
- B is `[0.9, 0.1]`. Its dot product is 0.9 and its length is about 0.91, so the cosine is about 0.99.

A has the larger dot product, but B points in almost the same direction, so cosine ranks B first. If all vectors are scaled to length 1, the dot product and cosine give the same ranking.

## Common mistakes

- Treating a similarity of 0.8 as "good" everywhere. Typical scores differ between models, so find a cut-off on your own data.
- Changing the embedding model without embedding all documents again.
- Forgetting that opposites can be close. "The payment succeeded" and "The payment failed" share a topic, so their vectors are often similar.

## What the research shows

HNSW, a widely used index, is a graph in several layers. The top layer has few points and long links; the bottom has every point. A search starts at the top, gets close quickly, and refines on the way down (Malkov and Yashunin, 2016).

# Exercise

Write `nearest(query, vectors, k)`. Return the positions of the `k` vectors with the highest cosine similarity to the query, best first.

```js starter
function nearest(query, vectors, k) {
  // cosine = dot(a, b) / (length(a) * length(b))
}
```

```js solution
function nearest(query, vectors, k) {
  const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  const cosine = (a, b) => dot(a, b) / (Math.hypot(...a) * Math.hypot(...b));
  return vectors
    .map((vector, i) => [i, cosine(query, vector)])
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([i]) => i);
}
```

```js checks
nearest([1, 0], [[0, 1], [1, 0.1], [1, 1]], 2) // => [1,2]
nearest([1, 0], [[100, 100], [0.1, 0]], 1) // => [1]
nearest([1, 1], [[-1, -1], [1, 0], [2, 2]], 3) // => [2,1,0]
```

# Learn more

- video | [Hierarchical Navigable Small Worlds (HNSW) Explained](https://www.youtube.com/watch?v=77QH0Y2PYKg) | DataMListic | How a fast approximate index works, in 8 minutes.
- read | [Approximate nearest neighbor search using HNSW graphs](https://arxiv.org/abs/1603.09320) | Malkov and Yashunin, 2016 | The original HNSW paper.
