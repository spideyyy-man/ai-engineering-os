---
title: Arrays and shapes
minutes: 8
---

Models work on **arrays**, not single numbers. The shape of an array tells you what each axis means: a batch of 32 sentences, 128 tokens each, with 768 numbers per token has shape `(32, 128, 768)`.

Most bugs in model code are shape bugs, so print shapes early:

```python
import numpy as np
x = np.zeros((32, 128, 768))
print(x.mean(axis=1).shape)  # (32, 768)
```

Reducing over an axis removes it. Here we averaged over the tokens and kept one vector per sentence.

## Worked example

Take a batch with 2 sentences, 3 tokens each and 4 numbers per token. Its shape is `(2, 3, 4)`, so it holds 2 x 3 x 4 = 24 numbers.

- `x[0]` picks the first sentence: shape `(3, 4)`.
- `x[:, 0]` picks the first token of every sentence: shape `(2, 4)`.
- `x.reshape(6, 4)` lists all tokens in one long column: the same 24 numbers, grouped differently.
- `x.transpose(0, 2, 1)` swaps the last two axes: shape `(2, 4, 3)`.

## Common mistakes

- Using `reshape` to swap axes. The shape comes out right, but the numbers land in the wrong places. Use `transpose`.
- Forgetting the batch axis. A single sentence still needs shape `(1, tokens, size)` if the model expects a batch.

# Exercise

Write `shape(x)`. It returns the shape of a nested array, like `x.shape` in NumPy. Assume every row has the same length.

```js starter
function shape(x) {
  // A plain number has shape []
}
```

```js solution
function shape(x) {
  return Array.isArray(x) ? [x.length, ...shape(x[0])] : [];
}
```

```js checks
shape(5) // => []
shape([1, 2, 3]) // => [3]
shape([[1, 2, 3], [4, 5, 6]]) // => [2,3]
shape([[[1], [2]], [[3], [4]], [[5], [6]]]) // => [3,2,1]
```

# Learn more

- video | [Python NumPy Tutorial for Beginners](https://www.youtube.com/watch?v=QUT1VHiLmmI&t=668s) | freeCodeCamp.org | From 11:08: creating arrays, shapes and data types. Reshaping starts at 43:57.
- read | [NumPy: the absolute basics for beginners](https://numpy.org/doc/stable/user/absolute_beginners.html) | NumPy documentation | The official introduction, with diagrams.
