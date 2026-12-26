---
title: Semantic search over your notes
type: Mini project
description: Embed your own notes and build a search box that finds them by meaning.
hours: 4–6 hours
tags: Embeddings, Search
needs: Any language, an embedding model (a small open one is fine) and at least 50 notes.
---

## Write the test first

Write 20 searches you would really make, and note which document should come up for each. Use different words from the document in at least half.

> Done when: You have a file with 20 searches and their expected documents.

## Load and split

Read the notes, split long ones by heading, and keep the title and path with each piece.

> Done when: Ten random pieces make sense when you read them on their own.

## Embed and store

Embed every piece once and save the vectors to disk. Skip files that have not changed.

> Done when: A second run with no changes embeds nothing.

## Search

Embed the query and rank by cosine similarity. A plain array is fast enough for a few thousand pieces.

> Done when: Results show the title, a snippet and a link to the note.

## Measure and improve

Compute recall@5 on your 20 searches. Compare it with plain keyword search, then combine the two.

> Done when: You have a small table with recall@5 for keyword, vector and hybrid search.
