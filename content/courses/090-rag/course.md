---
title: Retrieval-Augmented Generation
topic: RAG
level: Intermediate
description: Ground answers in your own documents: chunking, retrieval, reranking and evaluation.
tags: Embeddings, Search, RAG
---

# Quiz

## You switch to a new embedding model. What else must you do?

- [ ] Only embed new documents with it; old vectors stay valid
- [ ] Scale the old vectors to the length of the new ones
- [x] Embed every document again
- [ ] Make the chunks longer to match the new model

> Vectors from different models cannot be compared, even if they have the same length. Old documents would not match new queries.

## All vectors have length 1. How do cosine and dot product rank the documents?

- [x] In the same order
- [ ] In opposite order
- [ ] In the same order only for two dimensions
- [ ] Differently, because cosine also counts the length

> Cosine divides the dot product by both lengths. If they are 1, nothing changes.

## What is the downside of very large chunks?

- [x] One vector has to cover several topics
- [ ] An overlap between them is no longer possible
- [ ] Keyword search cannot read them
- [ ] The model can no longer cite them

> A vector for many topics matches no single one well. Large chunks also cost more in every prompt.

## Chunks have 300 tokens and overlap by 50. How far apart do they start?

- [ ] 50 tokens
- [ ] 300 tokens
- [ ] 350 tokens
- [x] 250 tokens

> Each chunk starts 300 - 50 = 250 tokens after the last, so 50 tokens appear in both.

## Which question is a poor fit for RAG over 10,000 contracts?

- [ ] What is the notice period in the Miller contract?
- [ ] Which clause covers late payment in contract 88?
- [x] How many of the contracts end this year?
- [ ] What does the Miller contract say about data protection?

> The answer depends on all contracts, and RAG sends only a few chunks. Store the end dates in a database and count there.

## Which search finds an exact error code most reliably?

- [ ] Vector search with a larger model
- [x] Keyword search (BM25)
- [ ] Vector search with an approximate index
- [ ] Vector search over smaller chunks

> Keyword search matches the exact characters. An embedding may treat two similar codes as the same.

## Why does a reranker read only the top 50 results, and not every chunk?

- [ ] It can only compare results that share a keyword
- [ ] It needs the scores of the first search as input
- [x] It runs a model on the query with each result, which is slow
- [ ] It would change the order of chunks that are not relevant

> Reading the query and a chunk together is accurate but expensive. The fast search narrows the list, and the reranker sorts what is left.

## The right chunk was among those sent to the model, but the answer is wrong. What should you fix?

- [x] The prompt or the model
- [ ] The chunk size
- [ ] The embedding model
- [ ] The number of results the search returns

> Retrieval did its job here. Look at what the model does with the text: is the instruction clear, and is the model good enough?
