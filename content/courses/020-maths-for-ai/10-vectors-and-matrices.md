---
title: Vectors and matrices
minutes: 10
keywords: linear algebra dot product matrix multiplication
---

A **vector** is a list of numbers, such as `[3, 4]`. A **matrix** is a table of numbers. Models store their knowledge in matrices and pass vectors through them.

The **dot product** multiplies two vectors position by position and adds the results: `[1, 2] · [10, 1] = 10 + 2 = 12`. It is large when the vectors point the same way, and 0 when they are at right angles.

Multiplying a matrix by a vector takes the dot product of **each row** with the vector. So a matrix turns one vector into another, often of a different length.

```python
W = np.array([[1, 2], [3, 4], [5, 6]])  # shape (3, 2)
x = np.array([10, 1])                   # shape (2,)
print(W @ x)                            # [12 34 56]
```

## The shape rule

`(a, b) @ (b, c)` gives `(a, c)`. The inner sizes must match, and they disappear. If you remember one rule from linear algebra, take this one.

## Worked example

A layer turns 2 numbers into 3, and you have a batch of 100 inputs:

- The inputs have shape `(100, 2)` and the weights `(2, 3)`.
- `inputs @ weights` has shape `(100, 3)`: one row of 3 results for each input.
- It takes 100 x 3 dot products of length 2, so 600 multiplications.

The length of `[3, 4]` is `sqrt(9 + 16) = 5`. Divide a vector by its length and you get a **unit vector** with the same direction.

## Common mistakes

- Using `*` for `@`. In NumPy, `*` multiplies position by position, and broadcasting can hide the error.
- Changing the order. `A @ B` and `B @ A` are usually different, and often only one of them is allowed.

# Exercise

Write `matmul(a, b)` for two matrices given as arrays of rows. Return `null` if the inner sizes do not match.

```js starter
function matmul(a, b) {
  // Each result is a row of a, times a column of b
}
```

```js solution
function matmul(a, b) {
  if (a[0].length !== b.length) return null;
  return a.map((row) => b[0].map((_, col) => row.reduce((sum, x, i) => sum + x * b[i][col], 0)));
}
```

```js checks
matmul([[1, 2], [3, 4], [5, 6]], [[10], [1]]) // => [[12],[34],[56]]
matmul([[1, 0], [0, 1]], [[5, 6], [7, 8]]) // => [[5,6],[7,8]]
matmul([[1, 2, 3]], [[4], [5], [6]]) // => [[32]]
matmul([[1, 2]], [[1, 2]]) // => null
```

# Learn more

- video | [Linear transformations and matrices](https://www.youtube.com/watch?v=kYB8IZa5AuE) | 3Blue1Brown | What a matrix does to space, as an animation.
- read | [A Programmer's Intuition for Matrix Multiplication](https://betterexplained.com/articles/matrix-multiplication/) | BetterExplained | Three ways to think about it.
- read | [Mathematics for Machine Learning](https://mml-book.github.io/) | Deisenroth, Faisal and Ong | A free textbook, if you want the full theory.
