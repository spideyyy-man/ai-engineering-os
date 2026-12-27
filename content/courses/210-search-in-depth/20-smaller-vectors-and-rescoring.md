---
title: Smaller vectors and rescoring
minutes: 10
keywords: embedding quantization quantisation int8 binary Hamming distance Matryoshka truncate dimensions rerank rescore memory
---

Ten million embeddings can need more than 40 GB of memory, only for the numbers. That often costs more than anything else in a search system.

An embedding usually stores each number in 4 bytes (float32). You can store **fewer bits per number**, or **fewer numbers**.

- **int8**: 1 byte per number, so 4 times smaller. Find the lowest and highest value of each dimension on sample data, and split that range into 256 levels. Values outside the range move to its edge.
- **Binary**: 1 bit per number, so 32 times smaller. A positive number becomes 1 and the rest become 0. Compare two vectors by counting the bits that differ. This count is the **Hamming distance**, and computers calculate it very quickly.
- **Matryoshka embeddings**: the model is trained so that the first numbers carry the most important information. You can keep the first 256 of 1,024 numbers and drop the rest. Scale the short vector to length 1 again before you use the dot product.

```check
You find the int8 range of one number from 100 short documents: -0.2 to 0.2. Later documents have 0.3 and 0.9 there. What goes wrong?
- [ ] Both are stored as 0, so the number is ignored
- [ ] They need 4 bytes, so memory grows
- [ ] The search stops with an error
- [x] Both get the top level, so their difference is lost
> Values outside the range move to its edge. A large and typical sample gives a range that fits later data.
```

For 10 million vectors with 1,024 numbers each:

| Stored as | Bytes per vector | Total |
|---|---|---|
| float32 | 4,096 | 40.96 GB |
| int8 | 1,024 | 10.24 GB |
| Matryoshka, first 256 numbers in float32 | 1,024 | 10.24 GB |
| binary | 128 | 1.28 GB |

```check
You keep the first 256 of 1,024 numbers and store them as binary. How much smaller is a vector than the full float32 version?
- [ ] 32 times
- [x] 128 times
- [ ] 36 times
- [ ] 8 times
> The savings multiply: 4 times fewer numbers and 32 times fewer bits per number. 4,096 bytes become 32. The more you cut, the more you need rescoring and a test.
```

## Rescoring

Small vectors lose detail, so use them only for the first step:

1. Search the small vectors and take more results than you need, for example 40.
2. Load a more exact version of those 40, which can stay on disk.
3. Score them again and keep the best 10.

## Worked example

The query is `[0.9, -0.1, 0.2, -0.3]`. In binary it is `1010`.

- A is `[0.1, -0.7, 0.1, -0.7]`, in binary `1010`. Distance **0**.
- B is `[0.8, 0.1, 0.5, -0.3]`, in binary `1110`. Distance **1**.
- C is `[-0.6, 0.5, -0.4, 0.5]`, in binary `0101`. Distance **4**.

Binary search puts A first. Now take the best two and rescore them with the full numbers:

- A: 0.09 + 0.07 + 0.02 + 0.21 = **0.39**
- B: 0.72 - 0.01 + 0.10 + 0.09 = **0.90**

B is clearly better. The signs of A match, but the sizes of its numbers do not. C was never loaded, and that is where the time is saved.

Now with 2,000 documents and 50 queries. The vectors are random numbers with a hidden topic, so that some documents really are close to each query:

```python run
import numpy as np

rng = np.random.default_rng(0)
topics = rng.normal(size=(50, 256))
docs = np.repeat(topics, 40, axis=0) + 1.5 * rng.normal(size=(2000, 256))
queries = topics + 1.5 * rng.normal(size=(50, 256))

exact = np.argsort(-(queries @ docs.T), axis=1)[:, :10]
different = ((queries > 0)[:, None] != (docs > 0)[None]).sum(axis=2)
by_bits = np.argsort(different, axis=1)      # the small vectors decide

for shortlist in (10, 20, 40, 100):
    kept = 0
    for q in range(50):
        candidates = by_bits[q, :shortlist]
        best = candidates[np.argsort(-(docs[candidates] @ queries[q]))[:10]]
        kept += len(set(best) & set(exact[q]))
    print(f"shortlist {shortlist:>3}: {kept / 500:.0%} of the true top 10")
print(f"{docs.nbytes // 2000} bytes per document, {256 // 8} as bits")
```

The first line is binary search without any help from rescoring. A longer shortlist brings the lost documents back, and you load only a few full vectors. Replace the 256 with 64 in all places: with fewer bits, the first step is rougher. (NumPy uses 8 bytes per number here. Real libraries start from 4, and pack 8 bits into each byte.)

## Common mistakes

- A shortlist that is too short. Rescoring can reorder the shortlist, but it cannot bring back a document that is not in it.
- Cutting vectors from a model that was not trained for it, without testing the loss.
- Finding the int8 ranges from a few examples. Use a large, typical sample.
- Shrinking a small collection. If float32 fits easily in memory, you only lose accuracy.

## What the research shows

Hugging Face and partners (2024) tested search quality on 15 datasets. With binary vectors, one 1,024-number model kept **92.53%** of its score, and **96.45%** with rescoring. Another model, e5-base-v2, kept only about **75%** with binary vectors. So test your own model first.

Kusupati et al. (2022) introduced Matryoshka training. In an image classification test, they used short vectors first and longer ones only for hard images. On average, the vectors were up to **14 times** smaller at the same accuracy.

# Objectives

- compute the memory a vector collection needs in different formats
- rank vectors by Hamming distance and rescore a shortlist
- find out which step of a two-step search lost a document

# Exercise

Write `search(query, docs, shortlist, k)`. First rank the documents by Hamming distance: count the positions where one number is above 0 and the other is not. Keep the best `shortlist`. Then sort those by dot product with the full numbers, highest first, and return the positions of the best `k` in `docs`. Positions start at 0. If two documents are equal in a step, keep the order they had before that step.

```python starter
def search(query, docs, shortlist, k):
    def hamming(i):
        return sum((x > 0) != (q > 0) for x, q in zip(docs[i], query))

    # Only step 1: rank by Hamming distance
    return sorted(range(len(docs)), key=hamming)[:k]
```

```python solution
def search(query, docs, shortlist, k):
    def hamming(i):
        return sum((x > 0) != (q > 0) for x, q in zip(docs[i], query))

    def dot(i):
        return sum(x * q for x, q in zip(docs[i], query))

    candidates = sorted(range(len(docs)), key=hamming)[:shortlist]
    return sorted(candidates, key=dot, reverse=True)[:k]
```

```python checks
search([0.9, -0.1, 0.2, -0.3], [[0.1, -0.7, 0.1, -0.7], [0.8, 0.1, 0.5, -0.3], [-0.6, 0.5, -0.4, 0.5]], 1, 1)  # => [0]
search([0.9, -0.1, 0.2, -0.3], [[0.1, -0.7, 0.1, -0.7], [0.8, 0.1, 0.5, -0.3], [-0.6, 0.5, -0.4, 0.5]], 2, 1)  # => [1]
search([1, 1], [[-1, -1], [0.2, 0.3], [0.9, -0.1]], 3, 3)  # => [2, 1, 0]
search([1, 1], [[0.5, 0.5], [1, 0], [0.25, 0.75]], 3, 3)  # => [0, 2, 1]
```

# Hints

- Work with positions, not with the vectors. The starter already sorts `range(len(docs))` for step 1.
- Cut the first ranking to `shortlist`, not to `k`. Then write a second key, the dot product: `sum(x * q for x, q in zip(docs[i], query))`.
- Sort the shortlist with `reverse=True` and cut it to `k`. Python's sort keeps equal items in order, also with `reverse=True`. Sorting from low to high and turning the list round with `[::-1]` does not.

# Learn more

- video | [Exploring Matryoshka Embedding Models](https://www.youtube.com/watch?v=xCtFzg0wNfs&t=147s) | Omarnj | From 2:27: the idea, the training and the use. It does not cover int8 or binary.
- read | [Binary and Scalar Embedding Quantization](https://huggingface.co/blog/embedding-quantization) | Hugging Face, 2024 | int8, binary and rescoring, with code and results for several models.
- read | [Introduction to Matryoshka Embedding Models](https://huggingface.co/blog/matryoshka) | Hugging Face, 2024 | How to train a model and cut its vectors, with code.
- read | [Matryoshka Representation Learning](https://arxiv.org/abs/2205.13147) | Kusupati et al., 2022 | The original paper.
