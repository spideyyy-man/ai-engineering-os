---
title: Arrays and shapes
minutes: 11
keywords: numpy ndarray axis dimension reshape transpose tensor batch
---

You pass a model the right numbers in the wrong arrangement. If you are lucky, you get an error. If you are not, you get a wrong answer and no error at all. This lesson gives you the habit that catches both: know the **shape** of every array.

> [!NOTE]
> You need basic Python: variables, lists, loops and functions. The lessons show Python, because AI work is done in Python. The exercises use JavaScript, because it runs in your browser with nothing to install. The next lesson sets up Python on your own computer. The table below covers what you need for the first one.

| Python | JavaScript |
|---|---|
| `len(x)` | `x.length` |
| `[a] + rest` | `[a, ...rest]` |
| `isinstance(x, list)` | `Array.isArray(x)` |
| `a if test else b` | `test ? a : b` |
| `def f(x): return x + 1` | `function f(x) { return x + 1; }` |

## What a shape tells you

An **array** is a block of numbers arranged in rows, columns and further directions. Each direction is called an **axis**. The **shape** lists the size of each axis, from the outside in.

NumPy is the standard Python library for arrays. Its `np.array` turns nested lists into one:

```python
import numpy as np

np.array(5).shape                 # ()      one number, no axes
np.array([1, 2, 3]).shape         # (3,)    one axis
np.array([[1, 2, 3],
          [4, 5, 6]]).shape       # (2, 3)  2 rows, 3 columns
```

To read a shape, give each axis a name. A language model cuts text into pieces called **tokens** (roughly, words or parts of words) and describes each token with a list of numbers. So `(32, 128, 768)` means 32 sentences, 128 tokens in each, and 768 numbers for each token.

The first axis is usually the **batch**: several examples handled together, because that is faster than one at a time.

## Picking out a part

Take a small batch with 2 sentences, 3 tokens each and 4 numbers per token. It holds 2 x 3 x 4 = 24 numbers.

```python
x = np.arange(24).reshape(2, 3, 4)   # the numbers 0 to 23

x[0].shape      # (3, 4)  the first sentence
x[:, 0].shape   # (2, 4)  the first token of every sentence
x[0, 0]         # [0 1 2 3]
```

An index picks one position and removes that axis. A `:` keeps the whole axis.

```check
x has shape (2, 3, 4): sentences, tokens, numbers. What does x[:, :, 0] give you?
- [ ] All the numbers of the first token, with shape (2, 4)
- [ ] The first sentence with all its tokens, with shape (3, 4)
- [x] The first number of every token, with shape (2, 3)
- [ ] The first number of the whole array, with shape ()
> The two colons keep the sentences and the tokens. The 0 is on the last axis, so it picks one of the four numbers and removes that axis.
```

## Reducing over an axis

`sum`, `mean` and `max` combine numbers along an axis. That axis disappears:

```python
x.mean(axis=1).shape   # (2, 4)  averaged over the 3 tokens
x.mean(axis=2).shape   # (2, 3)  averaged over the 4 numbers
```

`axis` names the axis that goes away, not the one that stays. The first line is a simple way to turn a sentence into one vector: average the vectors of its tokens.

## Regrouping is not swapping

Two operations change a shape, and they are easy to mix up:

- `reshape` keeps the numbers in the same reading order and cuts them into new rows.
- `transpose` swaps axes, so rows become columns.

```python
a = np.array([[0, 1, 2],
              [3, 4, 5]])

a.reshape(3, 2)   # [[0 1] [2 3] [4 5]]
a.transpose()     # [[0 3] [1 4] [2 5]]
```

Both results have shape `(3, 2)`, but the numbers are in different places. If the rows of `a` are two sentences, `transpose` keeps each sentence together, now as a column. `reshape` cuts across them.

With more than two axes, tell `transpose` the new order. `x.transpose(0, 2, 1)` keeps the batch and swaps the last two axes, so `(2, 3, 4)` becomes `(2, 4, 3)`.

```check
images has shape (10, 3, 224, 224): batch, colour, height, width. A library wants (batch, height, width, colour). What should you write?
- [ ] images.reshape(10, 224, 224, 3)
- [x] images.transpose(0, 2, 3, 1)
- [ ] images.transpose(0, 3, 1, 2)
- [ ] images.mean(axis=1)
> The new order is old axis 0, then 2, 3 and 1. The reshape also has the shape you want, but it mixes the colours of different pixels. That is the bug that gives no error.
```

## Common mistakes

- **Using `reshape` to swap axes.** The shape looks right and the data is scrambled. Use `transpose`.
- **Forgetting the batch axis.** One sentence still needs shape `(1, tokens, size)` if the model expects a batch. `sentence[None]` adds an axis of size 1 at the front.
- **Guessing.** Print `x.shape` after each step while you write. When the code works, keep the important ones as checks: `assert x.shape == (batch, tokens, size)`.

# Objectives

- name what each axis of an array stands for
- predict the shape after indexing, averaging or transposing
- choose between `reshape` and `transpose` for a given change

# Exercise

Write `shape(x)`. It returns the shape of a nested array as a list, like `x.shape` in NumPy. A plain number has the shape `[]`, and an empty array has the shape `[0]`. Assume every row has the same length.

```js starter
function shape(x) {
  // A plain number has shape []
}
```

```js solution
function shape(x) {
  if (!Array.isArray(x)) return [];
  if (x.length === 0) return [0];
  return [x.length, ...shape(x[0])];
}
```

```js checks
shape(5) // => []
shape([1, 2, 3]) // => [3]
shape([[1, 2, 3], [4, 5, 6]]) // => [2,3]
shape([[[1], [2]], [[3], [4]], [[5], [6]]]) // => [3,2,1]
shape([]) // => [0]
```

# Hints

- The first size is easy: it is the length of the outer array. What is left to find?
- The remaining sizes are the shape of one row, and every row has the same shape. So look at the first row only.
- Let the function call itself on `x[0]`. It stops when it reaches something that is not an array.

# Learn more

- video | [Python NumPy Tutorial for Beginners](https://www.youtube.com/watch?v=QUT1VHiLmmI&t=668s) | freeCodeCamp.org | From 11:08: creating arrays, shapes and data types. Reshaping starts at 43:57.
- read | [NumPy: the absolute basics for beginners](https://numpy.org/doc/stable/user/absolute_beginners.html) | NumPy documentation | The official introduction, with diagrams.
