---
title: Search in Depth
topic: Search
level: Advanced
description: Make vector search fast, shrink the vectors it stores, and measure whether the results are any good.
tags: Search, Embeddings, Evals
---

# Quiz

## An IVF index misses a true neighbour that is in the next cluster. What helps?

- [ ] Lower nprobe
- [x] Raise nprobe
- [ ] Use shorter queries
- [ ] Remove the centres

> A higher nprobe opens more clusters, so neighbours across a border are found. Each search takes longer.

## An index has 98% recall against exact search. What do you know?

- [ ] 98% of users are happy
- [ ] 98% of the documents are relevant
- [ ] The embedding model is good
- [x] It finds nearly the same results as exact search

> This compares the index with exact search only. If the embeddings are poor, both return poor results.

## 1 million vectors have 768 numbers each. How much memory do they need as binary vectors?

- [x] 96 MB
- [ ] 768 MB
- [ ] 3.07 GB
- [ ] 24 MB

> 768 bits are 96 bytes, and 1 million x 96 bytes is 96 MB. As float32 they need 3.07 GB.

## The best document is not in the binary shortlist. What does rescoring do?

- [ ] It finds the document anyway
- [ ] It builds the index again
- [x] It cannot help, so take a longer shortlist
- [ ] It lowers the Hamming distance

> Rescoring only reorders what the first step found.

## What makes it safe to cut a Matryoshka embedding short?

- [ ] All numbers are equal
- [x] Training puts the most important information first
- [ ] The last numbers are always 0
- [ ] It is stored in binary

> The model is also trained on the short versions, so the first numbers are useful on their own.

## For two queries, the first relevant result is at position 2 and position 4. What is the MRR?

- [x] 0.375
- [ ] 3
- [ ] 0.33
- [ ] 0.75

> (1/2 + 1/4) / 2 = 0.375. Average the reciprocals, not the positions.

## Your judged documents all came from keyword search. What is the risk when you test vector search?

- [ ] The queries become longer
- [ ] Recall cannot be calculated
- [ ] MRR goes above 1
- [x] Good new results count as irrelevant

> Vector search finds documents that nobody judged, and these usually count as wrong. Add its results to the pool and judge them.
