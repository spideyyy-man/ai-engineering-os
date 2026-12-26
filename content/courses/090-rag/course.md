---
title: Retrieval-Augmented Generation
topic: RAG
level: Intermediate
description: Ground answers in your own documents: chunking, retrieval, reranking and evaluation.
tags: Embeddings, Search, RAG
---

# Quiz

## Which search finds an exact error code most reliably?

- [ ] Vector search only
- [x] Keyword search (BM25)
- [ ] A higher temperature
- [ ] Larger chunks

> Keyword search matches the exact characters. An embedding may treat two similar codes as the same.

## The right chunk was never retrieved. What should you fix first?

- [ ] The prompt
- [ ] The generator model
- [x] Retrieval
- [ ] The output format

> The model cannot use text it never received, so changing the prompt or the model will not help.

## What is the downside of very large chunks?

- [x] They blur several topics into one vector
- [ ] They cannot be embedded
- [ ] They break JSON
- [ ] They need no overlap

> One vector has to stand for everything in the chunk, so it matches no single topic well.

## Chunks have 300 tokens and overlap by 50. How far apart do they start?

- [ ] 50 tokens
- [ ] 300 tokens
- [ ] 350 tokens
- [x] 250 tokens

> Each chunk starts 300 - 50 = 250 tokens after the last, so 50 tokens appear in both.

## What does a reranker do?

- [ ] Creates the embeddings
- [x] Reorders the search results more carefully
- [ ] Deletes old documents
- [ ] Writes the final answer

> It reads the query and each result together. That is more accurate than comparing vectors, but too slow for every document.

## You switch to a new embedding model. What else must you do?

- [ ] Nothing
- [ ] Lower the temperature
- [x] Embed every document again
- [ ] Make the chunks longer

> Vectors from different models cannot be compared, so old documents would not match new queries.
