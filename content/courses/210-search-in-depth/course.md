---
title: Search in Depth
topic: Search
level: Advanced
description: Make vector search fast, shrink the vectors it stores, and measure whether the results are any good.
tags: Search, Embeddings, Evals
---

# Quiz

## An IVF index misses a true neighbour that is in the next cluster. What helps?

- [ ] Lower nprobe for this query
- [x] Raise nprobe
- [ ] Store the vectors in 1 byte per number
- [ ] Return more results from the same cluster

> A higher nprobe opens more clusters, so neighbours across a border are found. Each search takes longer.

## An index has 98% recall against exact search. What do you know?

- [ ] 98% of the queries get a useful answer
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

- [ ] It finds the document with the full numbers
- [ ] It searches the rest of the collection
- [x] It cannot help, so take a longer shortlist
- [ ] It moves the document up by one place

> Rescoring only reorders what the first step found.

## A filter passes 1% of the documents, spread evenly. You take 200 candidates from the index and filter afterwards. How many results do you expect?

- [ ] 200, because the index applies the filter
- [ ] 20, because 200 candidates are plenty
- [x] About 2, so the page looks nearly empty
- [ ] None, because an index cannot be filtered

> 1% of 200 is 2. Compare the matching documents directly, or use an index that filters while it searches.

## An assistant searches the documents of many companies. Where should the company filter get its value?

- [ ] From the question, because it names the company
- [x] From the login session on the server
- [ ] From the arguments the model writes for the search tool
- [ ] From the system prompt, which names the company

> Text from a user or a model can be wrong or manipulated. The server knows who is logged in, and it must apply the filter to every search.

## What makes it safe to cut a Matryoshka embedding short?

- [ ] Every number carries the same information
- [x] Training puts the most important information first
- [ ] The last numbers are always close to 0
- [ ] The numbers are sorted by size

> The model is also trained on the short versions, so the first numbers are useful on their own.

## For two queries, the first relevant result is at position 2 and position 4. What is the MRR?

- [x] 0.375
- [ ] 3
- [ ] 0.33
- [ ] 0.75

> (1/2 + 1/4) / 2 = 0.375. Average the reciprocals, not the positions.

## Your judged documents all came from keyword search. What is the risk when you test vector search?

- [ ] Vector search gets a score that is too high
- [ ] Recall cannot be calculated at all
- [ ] Both systems return the same documents
- [x] Good new results count as irrelevant

> Vector search finds documents that nobody judged, and these usually count as wrong. Add its results to the pool and judge them.
