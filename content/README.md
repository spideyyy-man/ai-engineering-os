# Writing content

Everything learners read is a Markdown file in this folder. No code changes are needed to add to it.

| To add | Do this |
|---|---|
| A lesson | Write it in the browser at `/studio`, or run `npm run new:lesson -- agents "Planning ahead"`. Add `--after the-agent-loop` to put it after that lesson |
| A course | `npm run new:course -- "Graph Neural Networks"`, then add it to `src/lib/content/roadmap.ts` |
| An interview question | Copy a file in `interview/` |
| A paper | Copy a file in `papers/`. The file name is its arXiv ID |
| A guided project | Copy a file in `projects/` |

Run `npm run dev` and open the page. It updates each time you save. If something is wrong, the terminal says which file, which line where it can, and what to fix.

## The lesson studio

The page `/studio` needs no set-up. It shows the lesson as learners will see it while you type, names the first problem with its line, and has buttons for questions, callouts, widgets, tables and code. Choose the course and the position, and it works out the file name. **Test the exercise** runs the solution and the starter code. **Propose on GitHub** opens a page with the new file filled in, and GitHub leads you to a pull request. Add a question about the lesson to the quiz in the course's `course.md` too. The draft stays in your browser.

## File names

`courses/130-agents/20-the-agent-loop.md`

- The **number** sets the order. Numbers go up in tens, so `25-…` fits between `20-…` and `30-…`.
- The **rest** is the address of the page, and the learner's progress is saved under it. Changing the number or the title is fine. Do not rename the rest once a lesson is published.
- **Questions** work the same way: a learner's review schedule is saved under the text of the question. Rewording a question starts it afresh for everyone, so do that only when it is wrong or unclear.

## A lesson

````markdown
---
title: Arrays and shapes
minutes: 8
keywords: other words, people search for
---

The lesson. Start with the problem it solves. Headings inside the text start with ##.

```check
What is the shape of `x.mean(axis=1)` if x has shape (8, 10, 64)?
- [x] (8, 64)
- [ ] (8, 10)
> Averaging over an axis removes it.
```

> [!WARNING]
> A callout. NOTE and TIP also work.

# Objectives

- predict the shape of an array after a reduction

# Exercise

What to write, in one or two sentences.

```python starter
def shape(x):
    # A plain number has no axes
    ...
```

```python solution
def shape(x):
    return (len(x), *shape(x[0])) if isinstance(x, list) else ()
```

```python checks
shape(5)  # => ()
shape([[1, 2, 3], [4, 5, 6]])  # => (2, 3)
```

# Hints

- A nudge first.
- Then something close to the answer.

# Learn more

- video | [Title](https://…) | Author | What to watch it for
- read | [Title](https://…) | Author | What to read it for
````

`keywords`, `# Objectives` and `# Hints` can be left out. The rest is required. Objectives complete the sentence "After this lesson you can…". The code is Python 3.14, and it runs in the reader's browser. The standard library and NumPy are available, other packages are not. NumPy adds about 5 MB to the first run, so import it only where it helps. A check may compare an array with a list: `f(3)  # => [0, 1, 2]`. In the checks, both sides are Python: the call, then `# => `, then the value it must give. Numbers may differ by up to 1e-9, so `0.1 + 0.2` passes for `0.3`; ask for rounding when the last digits could differ more. A tuple equals a list with the same values. The starter must run without an error and fail at least one check. Backticks in questions and options become inline code. The text also supports tables, lists, links, bold and highlighted code blocks.

## Code the reader can run

Add `run` to a Python block, and the reader can change the code and run it in the lesson:

````md
```python run
import numpy as np

a = np.arange(6).reshape(2, 3)
a, a.sum(axis=0)
```
````

The last line shows its value, as in a notebook. NumPy arrays are drawn as coloured cells, several at once when the last line lists them. The blocks of a lesson share their variables from top to bottom, so import NumPy once. `npm test` runs them all. When a block is meant to fail, say so in it: `# raises ValueError`.

Integers in the browser are `int32`, because that Python is a 32-bit program. On a normal computer they are `int64`.

## Interactive widgets

A widget lets the reader try the idea. Put its name in a block of its own:

````markdown
```widget
gradient-descent
```
````

| Name | The reader changes | The reader sees |
|---|---|---|
| `broadcasting` | the shapes of two arrays | which axes stretch, or why they do not fit |
| `array-indexing` | an index or a slice for each axis | the cells it takes, and the shape of the result |
| `array-axis` | the axis, `sum`, `mean` or `max`, and `keepdims` | the cells collapse into one number each |
| `array-reshape` | the new shape, or `.T` or `ravel` | where each value goes |
| `gradient-descent` | the learning rate | slow, good and diverging steps on `(w - 3)^2` |
| `softmax-temperature` | temperature and top-p | the chance of each next word |
| `self-attention` | a query, and the causal mask | scores and weights over a short sentence |
| `tokenizer-merges` | the training text | byte-pair merges, one at a time |
| `cosine-similarity` | two vectors, by dragging | dot product, lengths and cosine |
| `lora-parameters` | rank and matrix size | trained numbers, and their share |
| `kv-cache-memory` | model, context and users | memory for weights and cache on a 24 GB GPU |
| `chunking-overlap` | chunk size and overlap | whether a sentence stays whole |
| `quantisation` | bits, and one large weight | levels and rounding error |
| `judge-agreement` | how a judge votes | overall agreement against passes and fails |
| `matrix-multiply` | two shapes, and a cell of the result | a row meeting a column, cell by cell |
| `neural-network` | points, activation and start weights | a 2-3-1 network learning, with its loss and weights |
| `backpropagation` | two weights | values going forward and gradients coming back |
| `overfitting` | polynomial degree and training points | the error on training points and on new ones |
| `next-token` | temperature | a text growing word by word, each drawn at random |
| `rag-pipeline` | the question, and how many chunks | its vector, the nearest chunks and the prompt |
| `agent-loop` | whether a tool fails, and the step limit | each call, its result and its input tokens |
| `diffusion` | direction, steps and noise | a picture turning to noise and back |
| `batching` | the longest answers | one queue served in static and continuous batches |

Put it right after the text or worked example it belongs to; the first values match the lessons. One for each lesson is usually enough. To build a new one, follow the note at the top of `src/lib/widgets/names.ts`.

## What makes a good lesson

1. **One idea.** 8 to 15 minutes. If it needs two, write two lessons.
2. **Problem first.** Say what goes wrong without the idea before you explain it.
3. **Real numbers.** The worked example can be checked by hand, and you have checked it.
4. **Ask before telling.** Put one or two `check` questions right after the idea they test. Wrong options are mistakes people really make.
5. **Simple words.** Short sentences. Explain a term the first time.
6. **Honest claims.** Give a source for research findings. Leave out numbers you cannot source, and say when something may change.

`npm test` checks that every solution passes, every starter fails and every course has a subject in `src/lib/stages.ts`.
