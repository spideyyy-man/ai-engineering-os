---
title: The RAG pipeline and chunking
minutes: 11
---

**Retrieval-augmented generation (RAG)** finds relevant text first, then asks the model to answer from it. The steps are load, chunk, embed, retrieve and generate.

**Chunking** is where many pipelines go wrong. Small chunks match precisely but lose context. Large chunks keep context but blur several topics into one vector. Start with a few hundred tokens, split on headings and paragraphs, and add a small overlap.

Tell the model to answer only from the given text, to cite it, and to say when the answer is not there.

## Worked example

A document has 1,000 tokens. With chunks of 300 and an overlap of 50, each chunk starts 250 tokens after the last:

- Chunk 1 covers tokens 0 to 300, chunk 2 covers 250 to 550, chunk 3 covers 500 to 800 and chunk 4 covers 750 to 1,000.
- A sentence that crosses token 300 is cut in chunk 1 but whole in chunk 2.

Keep the source with each chunk, such as the title, heading and page. The title gives the model context, and the page lets the user check the answer.

## Common mistakes

- Cutting tables and code in half. Keep them whole, even if the chunk gets longer.
- Embedding a chunk such as "It must be renewed every year" on its own. Nobody can tell what "it" is. Add the heading in front.
- Sending as many chunks as fit. Irrelevant text can distract the model, and you pay for all of it.

## What the research shows

Anthropic (2024) added a short, generated explanation to each chunk before indexing it, such as which company and quarter it is about. In its tests, the share of searches that missed the right chunk in the top 20 fell from **5.7% to 3.7%**, and to **2.9%** together with keyword search.

The same article says that if all your documents fit in about 200,000 tokens, you can put everything in the prompt and skip RAG. Compare the cost of both.

# Exercise

Write `chunk(words, size, overlap)`. Split an array of words into chunks of up to `size` words, where each chunk repeats the last `overlap` words of the one before. Stop once a chunk reaches the end.

```js starter
function chunk(words, size, overlap) {
  // How far does the start move each time?
}
```

```js solution
function chunk(words, size, overlap) {
  const chunks = [];
  for (let start = 0; start < words.length; start += size - overlap) {
    chunks.push(words.slice(start, start + size));
    if (start + size >= words.length) break;
  }
  return chunks;
}
```

```js checks
chunk([1, 2, 3, 4, 5], 3, 1) // => [[1,2,3],[3,4,5]]
chunk([1, 2, 3, 4, 5, 6], 3, 1) // => [[1,2,3],[3,4,5],[5,6]]
chunk([1, 2, 3, 4], 2, 0) // => [[1,2],[3,4]]
chunk([1, 2], 5, 2) // => [[1,2]]
chunk([], 3, 1) // => []
```

# Learn more

- video | [Learn RAG From Scratch](https://www.youtube.com/watch?v=sVcwVQRHIc8&t=353s) | freeCodeCamp.org | From 5:53: indexing, retrieval and generation in code.
- read | [Contextual retrieval in AI systems](https://www.anthropic.com/news/contextual-retrieval) | Anthropic | Measured results for adding context to chunks.
- read | [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) | Lewis et al., 2020 | The paper that gave RAG its name.
