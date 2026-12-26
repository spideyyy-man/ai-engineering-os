---
title: Better retrieval and evaluation
minutes: 11
---

Vector search can miss exact terms such as error codes and product names. **Hybrid search** combines it with keyword search (BM25). A **reranker** then rescores the top results with a slower, more accurate model.

Measure the two halves separately:

- **Retrieval**: is the right chunk in the top k? (recall@k)
- **Generation**: is the answer supported by the retrieved text? (faithfulness)

If retrieval missed the chunk, no prompt change can fix the answer. Write 30 to 50 real questions with known sources before tuning anything.

## Worked example

Hybrid search has to combine two rankings whose scores are on different scales. **Reciprocal rank fusion** uses only the positions. Each list adds `1 / (60 + rank)` to a document's score:

- Document A is 1st in vector search and 3rd in keyword search: 1/61 + 1/63, about 0.0323.
- Document B is 2nd in vector search and is not found by keyword search: 1/62, about 0.0161.

A wins, because both methods found it.

## Finding the fault

- The right chunk is not in the top 50: fix chunking or search.
- It is in the top 50 but not in the 5 you send: add a reranker.
- It was sent, but the answer is wrong: fix the prompt or the model.

## Common mistakes

- Testing only with questions that have an answer. Add some that do not, and check that the system says so.
- Writing test questions with the document's own words. Real users phrase things differently.

## What the research shows

Liu et al. (2023) moved the relevant passage around in a long input. Models did best when it was at the **beginning or the end**, and clearly worse when it was in the middle. So send fewer chunks, and put the best ones where the model uses them well.

# Exercise

Write `recallAtK(results, relevant, k)`. `results` is the ranked list of document IDs and `relevant` holds the IDs that should be found. Return the share of `relevant` that appears in the first `k` results.

```js starter
function recallAtK(results, relevant, k) {
}
```

```js solution
function recallAtK(results, relevant, k) {
  const top = results.slice(0, k);
  return relevant.filter((id) => top.includes(id)).length / relevant.length;
}
```

```js checks
recallAtK(["a", "b", "c", "d"], ["a", "d"], 2) // => 0.5
recallAtK(["a", "b", "c", "d"], ["a", "d"], 4) // => 1
recallAtK(["a", "b"], ["z"], 2) // => 0
```

# Learn more

- video | [Learn RAG From Scratch](https://www.youtube.com/watch?v=sVcwVQRHIc8&t=1700s) | freeCodeCamp.org | From 28:20: RAG Fusion, which merges several rankings.
- read | [Lost in the Middle](https://arxiv.org/abs/2307.03172) | Liu et al., 2023 | How the position of a fact affects the answer.
