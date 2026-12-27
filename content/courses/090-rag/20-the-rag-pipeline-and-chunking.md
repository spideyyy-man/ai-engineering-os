---
title: The RAG pipeline and chunking
minutes: 13
keywords: retrieval-augmented generation chunk size overlap citations indexing
---

Ask a model about your company's travel policy and it has two options: admit that it does not know, or make something up. The policy was never in its training data. Training it again for each new version would be slow and expensive. Pasting every company document into every prompt costs money on each question, and soon does not fit.

**Retrieval-augmented generation (RAG)** finds the relevant text first, then asks the model to answer from it. It has two parts:

| When | Steps |
|---|---|
| Once, and again when a document changes | load the documents, cut them into **chunks**, embed each chunk, store it |
| For every question | embed the question, retrieve the best chunks, generate the answer |

## Chunking

Chunking is where many pipelines go wrong. One vector has to stand for the whole chunk:

| | Small chunks | Large chunks |
|---|---|---|
| Match | precise | blurred, because several topics share a vector |
| Context for the answer | may be missing | complete |
| Cost per question | low | high |

Start with a few hundred tokens, split on headings and paragraphs, and add a small **overlap**, so that a sentence at a border is whole in at least one chunk.

## Worked example

A document has 1,000 tokens. With chunks of 300 and an overlap of 50, each chunk starts 250 tokens after the last:

- Chunk 1 covers tokens 0 to 300, chunk 2 covers 250 to 550, chunk 3 covers 500 to 800 and chunk 4 covers 750 to 1,000.
- A sentence that runs from token 290 to 310 is cut in chunk 1 but whole in chunk 2.

Draw it. Each row is a chunk, and each cell stands for 50 tokens:

```python run
import numpy as np

length, size, overlap = 1000, 300, 50
starts = range(0, length - overlap, size - overlap)

covered = np.zeros((len(starts), length // 50))
for row, start in enumerate(starts):
    covered[row, start // 50 : (start + size) // 50] = 1

tokens = sum(min(size, length - start) for start in starts)
print(len(starts), "chunks,", tokens, "tokens to embed")
covered
```

Where two rows share a column, the text is stored twice. Set the overlap to 0 and the shared columns disappear. Set it to 200: how many chunks do you store and embed now?

```widget
chunking-overlap
```

```check
A document has 2,000 tokens. You use chunks of 400 tokens with an overlap of 100. How many chunks do you get?
- [ ] 5
- [ ] 6
- [x] 7
- [ ] 20
> Each chunk starts 300 tokens after the last: 0, 300, 600, 900, 1,200, 1,500 and 1,800. The one that starts at 1,500 ends at 1,900, so a seventh is needed. 5 is the answer without any overlap.
```

A chunk also has to make sense alone. Keep its source with it, such as the title, heading and page. The title gives the model context, and the page lets the user check the answer.

```check
The handbook says under "First-aid certificate": "It must be renewed every two years." The search for "How long is a first-aid certificate valid?" does not find this chunk. What is the best fix?
- [ ] Ask the model to try harder to find the certificate rules
- [x] Put the heading in front of the chunk before embedding it
- [ ] Use smaller chunks, so that the match is more precise
- [ ] Send the 50 best chunks to the model instead of 5
> The chunk says "it", so neither its vector nor its words mention first aid. The heading supplies that. Smaller chunks would lose even more context, and sending 50 only helps by luck.
```

Try the repair. This small retriever counts shared words, which is much cruder than embeddings but fails here for the same reason:

```python run
import re

question = "How long is a first-aid certificate valid?"
chunks = ["It must be renewed every two years.",
          "First-aid kits hang in every kitchen."]
heading = ""   # try "First-aid certificate: "
chunks[0] = heading + chunks[0]

def words(text):
    return set(re.findall(r"\w+", text.lower()))

def score(chunk):
    return len(words(question) & words(chunk)) / len(words(chunk)) ** 0.5

best = max(chunks, key=score)
print([round(score(chunk), 2) for chunk in chunks])
print(f"Answer from this source only: <source>{best}</source>\n{question}")
```

Without the heading, the right chunk scores 0 and the model receives a text about the kitchen. Fill in the heading and run it again. The model did not change, only what it gets to read.

## The prompt

Tell the model to answer only from the given text, to cite it, and to say when the answer is not there:

```text
Answer the question using only the sources below.
After each claim, cite its source like this: [2].
If the sources do not contain the answer, reply:
"I could not find this in the handbook."

<source id="1" title="Travel policy, page 4">
Trains under 4 hours are booked in second class.
</source>
<source id="2" title="Travel policy, page 7">
Hotels are paid up to 140 euros per night.
</source>

Question: Can I book first class to Lyon? The trip takes 2 hours.
```

Follow a question from its vector to the finished prompt.

```widget
rag-pipeline
```

## When not to use RAG

- **All your text fits in the prompt.** Anthropic's article below suggests this up to about 200,000 tokens. Compare the cost: you pay for all of it on every question, though prompt caching lowers that.
- **The question needs every document**, such as "How many contracts end in May?". RAG returns a few chunks, so it cannot count. Use a database.
- **The problem is tone or format.** That is a matter for the prompt.

## Common mistakes

- Cutting tables and code in half. Keep them whole, even if the chunk gets longer.
- Sending as many chunks as fit. Irrelevant text can distract the model, and you pay for all of it.
- Never updating the index. A deleted or changed document stays searchable until you remove its chunks.
- Ignoring access rights. If a user may not open a document, the search must not return it either.

## What the research shows

Anthropic (2024) added a short, generated explanation to each chunk before indexing it, such as which company and quarter it is about. In its tests, the share of relevant chunks missing from the top 20 fell from **5.7% to 3.7%**, and to **2.9%** together with keyword search. These are the company's own measurements, so check the gain on your documents.

# Objectives

- work out where chunks start and how many a document gives
- repair a chunk that cannot be found because it lacks context
- write a prompt that answers from sources, cites them and admits gaps
- recognise questions that RAG cannot answer

# Exercise

Write `chunk(words, size, overlap)`. Split a list of words into chunks of up to `size` words, where each chunk repeats the last `overlap` words of the one before. `overlap` is at least 0 and always smaller than `size`. Stop once a chunk reaches the end, so that no chunk only repeats old words. An empty list gives no chunks.

```python starter
def chunk(words, size, overlap):
    # How far does the start move each time?
    return [words[start : start + size] for start in range(0, len(words), size)]
```

```python solution
def chunk(words, size, overlap):
    chunks = []
    for start in range(0, len(words), size - overlap):
        chunks.append(words[start : start + size])
        if start + size >= len(words):
            break
    return chunks
```

```python checks
chunk(["a", "b", "c", "d", "e"], 3, 1)  # => [["a", "b", "c"], ["c", "d", "e"]]
chunk(["a", "b", "c", "d", "e", "f"], 3, 1)  # => [["a", "b", "c"], ["c", "d", "e"], ["e", "f"]]
chunk(["a", "b", "c", "d"], 2, 0)  # => [["a", "b"], ["c", "d"]]
chunk(["a", "b"], 5, 2)  # => [["a", "b"]]
chunk([], 3, 1)  # => []
```

# Hints

- The start moves by the size of a chunk minus the part that is repeated.
- `words[start : start + size]` is safe at the end: a slice returns fewer words if there are no more, and never raises an error.
- After adding a chunk, leave the loop if `start + size` is at least `len(words)`. Without this, the first check gets an extra chunk `["e"]`.

# Learn more

- video | [Learn RAG From Scratch](https://www.youtube.com/watch?v=sVcwVQRHIc8&t=353s) | freeCodeCamp.org | From 5:53: indexing, retrieval and generation in code.
- read | [Contextual retrieval in AI systems](https://www.anthropic.com/news/contextual-retrieval) | Anthropic | Measured results for adding context to chunks.
- read | [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) | Lewis et al., 2020 | The paper that gave RAG its name.
