---
title: Vectorisation and broadcasting
minutes: 9
---

A Python loop handles one number at a time. A **vectorised** operation hands the whole array to compiled code and is often many times faster.

**Broadcasting** lets arrays of different shapes combine. NumPy lines up shapes from the right, and an axis of size 1 stretches to match:

```python
scores = np.random.rand(4, 3)
scores - scores.mean(axis=1, keepdims=True)  # (4, 3) - (4, 1)
```

Without `keepdims=True` the mean has shape `(4,)`, which does not line up with `(4, 3)` and raises an error.

## Worked example

Subtract the row mean from each row of `[[1, 2, 3], [4, 5, 9]]`:

- The row means are 2 and 6. With `keepdims=True` they have shape `(2, 1)`.
- NumPy stretches that column across the 3 columns.
- The result is `[[-1, 0, 1], [-2, -1, 3]]`, and each row now adds up to 0.

## Common mistakes

- Silent broadcasting. Subtracting shape `(3,)` from shape `(3, 1)` raises no error. It gives a `(3, 3)` array, and a loss computed from it is wrong. Check that predictions and targets have the same shape.
- Expecting `np.vectorize` to be fast. It is a loop in disguise.

# Exercise

Write `broadcastShape(a, b)`. Line the shapes up from the right. Two sizes match if they are equal or one of them is 1. Return the combined shape, or `null` if they do not match.

```js starter
function broadcastShape(a, b) {
  // Treat a missing axis on the left as size 1
}
```

```js solution
function broadcastShape(a, b) {
  const n = Math.max(a.length, b.length);
  const out = [];
  for (let i = 1; i <= n; i++) {
    const x = a[a.length - i] ?? 1;
    const y = b[b.length - i] ?? 1;
    if (x !== y && x !== 1 && y !== 1) return null;
    out.unshift(x === 1 ? y : x);
  }
  return out;
}
```

```js checks
broadcastShape([4, 3], [4, 1]) // => [4,3]
broadcastShape([4, 3], [3]) // => [4,3]
broadcastShape([4, 3], [4]) // => null
broadcastShape([8, 1, 6], [7, 1]) // => [8,7,6]
```

# Learn more

- video | [Python NumPy Tutorial for Beginners](https://www.youtube.com/watch?v=QUT1VHiLmmI&t=95s) | freeCodeCamp.org | From 1:35: why NumPy is faster than lists.
- read | [Broadcasting](https://numpy.org/doc/stable/user/basics.broadcasting.html) | NumPy documentation | The exact rules, with a picture for each case.
