---
title: Smaller vectors and rescoring
minutes: 12
keywords: embedding quantization quantisation int8 binary Hamming distance Matryoshka truncate dimensions rerank rescore memory
---

An embedding usually stores each number in 4 bytes (float32). With millions of vectors, memory becomes the main cost. You can store **fewer bits per number**, or **fewer numbers**.

- **int8**: 1 byte per number, so 4 times smaller. Find the lowest and highest value of each dimension on sample data, and split that range into 256 levels.
- **Binary**: 1 bit per number, so 32 times smaller. A positive number becomes 1 and the rest become 0. Compare two vectors by counting the bits that differ. This count is the **Hamming distance**, and computers calculate it very quickly.
- **Matryoshka embeddings**: the model is trained so that the first numbers carry the most important information. You can keep the first 256 of 1,024 numbers and drop the rest. Scale the short vector to length 1 again before you use the dot product.

For 10 million vectors with 1,024 numbers each:

- float32: 40.96 GB
- int8: 10.24 GB
- binary: 1.28 GB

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

## Common mistakes

- A shortlist that is too short. Rescoring can reorder the shortlist, but it cannot bring back a document that is not in it.
- Cutting vectors from a model that was not trained for it, without testing the loss.
- Finding the int8 ranges from a few examples. Use a large, typical sample.

## What the research shows

Hugging Face and partners (2024) tested search quality on 15 datasets. With binary vectors, one 1,024-number model kept **92.53%** of its score, and **96.45%** with rescoring. Another model, e5-base-v2, kept only about **75%**, even with rescoring. So test your own model first.

Kusupati et al. (2022) introduced Matryoshka training. In an image classification test, they used short vectors first and longer ones only for hard images. On average, the vectors were up to **14 times** smaller at the same accuracy.

# Exercise

Write `search(query, docs, shortlist, k)`. First rank the documents by Hamming distance: count the positions where one number is above 0 and the other is not. Keep the best `shortlist`. Then sort those by dot product with the full numbers, highest first, and return the positions of the best `k`.

```js starter
function search(query, docs, shortlist, k) {
  // Step 1: Hamming distance, lowest first
  // Step 2: dot product, highest first
}
```

```js solution
function search(query, docs, shortlist, k) {
  const hamming = (d) => d.filter((x, i) => x > 0 !== query[i] > 0).length;
  const dot = (d) => d.reduce((sum, x, i) => sum + x * query[i], 0);
  return docs
    .map((_, i) => i)
    .sort((a, b) => hamming(docs[a]) - hamming(docs[b]))
    .slice(0, shortlist)
    .sort((a, b) => dot(docs[b]) - dot(docs[a]))
    .slice(0, k);
}
```

```js checks
search([0.9, -0.1, 0.2, -0.3], [[0.1, -0.7, 0.1, -0.7], [0.8, 0.1, 0.5, -0.3], [-0.6, 0.5, -0.4, 0.5]], 1, 1) // => [0]
search([0.9, -0.1, 0.2, -0.3], [[0.1, -0.7, 0.1, -0.7], [0.8, 0.1, 0.5, -0.3], [-0.6, 0.5, -0.4, 0.5]], 2, 1) // => [1]
search([1, 1], [[-1, -1], [0.2, 0.3], [0.9, -0.1]], 3, 3) // => [2,1,0]
```

# Learn more

- video | [Exploring Matryoshka Embedding Models](https://www.youtube.com/watch?v=xCtFzg0wNfs&t=147s) | Omarnj | From 2:27: the idea, the training and the use. It does not cover int8 or binary.
- read | [Binary and Scalar Embedding Quantization](https://huggingface.co/blog/embedding-quantization) | Hugging Face, 2024 | int8, binary and rescoring, with code and results for several models.
- read | [Introduction to Matryoshka Embedding Models](https://huggingface.co/blog/matryoshka) | Hugging Face, 2024 | How to train a model and cut its vectors, with code.
- read | [Matryoshka Representation Learning](https://arxiv.org/abs/2205.13147) | Kusupati et al., 2022 | The original paper.
