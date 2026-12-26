---
title: Vectorisation and broadcasting
minutes: 10
keywords: numpy loop speed keepdims broadcast rules
---

You have a million scores and want to subtract the average from each. A Python loop does it one number at a time, and for every number Python must look up types and methods again. Model code does this kind of work all day, so it cannot afford loops.

## Vectorise: one operation, whole array

A **vectorised** operation hands the whole array to compiled code:

```python
import numpy as np
scores = np.random.rand(1_000_000)

slow = np.array([s - 0.5 for s in scores])   # a Python loop
fast = scores - 0.5                          # vectorised
```

Both give the same numbers. The second is usually many times faster. Time them yourself with `%timeit` in a notebook.

To vectorise a loop, ask what happens to *every* element and write that for the array. `if s > 0.5` inside a loop becomes `np.where(scores > 0.5, 1, 0)`.

## Broadcasting: combine different shapes

In `scores - 0.5`, an array meets a single number. NumPy **broadcasts** the number: it acts as if the 0.5 were repeated a million times. The same works between arrays, with these rules:

1. Line the shapes up from the **right**.
2. A missing axis on the left counts as size 1.
3. Two sizes match if they are equal, or if one of them is 1. The 1 stretches.
4. Anything else is an error.

| Shapes | Lined up | Result |
|---|---|---|
| `(4, 3)` and `(3,)` | 4 and 1, 3 and 3 | `(4, 3)` |
| `(4, 3)` and `(4, 1)` | 4 and 4, 3 and 1 | `(4, 3)` |
| `(4, 3)` and `(4,)` | 3 and 4 | error |

```widget
broadcasting
```

## Worked example

Subtract each row's mean from that row:

```python
x = np.array([[1, 2, 3],
              [4, 5, 9]])

x.mean(axis=1)                      # [2. 6.], shape (2,)
x - x.mean(axis=1, keepdims=True)   # [[-1. 0. 1.] [-2. -1. 3.]]
```

`mean(axis=1)` removes the axis, which leaves `(2,)`. That does not line up with `(2, 3)`. With `keepdims=True` the axis stays with size 1, so the means form a column of shape `(2, 1)` that stretches across the 3 columns. Each row of the result now adds up to 0.

```check
images has shape (32, 3, 224, 224), and mean holds one number per colour, with shape (3,). What does images - mean do?
- [ ] It subtracts the right mean from each colour, because both have a 3
- [x] It raises an error, because 224 is lined up with 3
- [ ] It subtracts the first mean from every colour
- [ ] It raises an error, because the arrays have different numbers of axes
> Shapes line up from the right, so the 3 meets the width of 224. Reshape the mean to (3, 1, 1) and it lines up with the colours. A different number of axes is allowed.
```

## The bug that gives no error

Three predictions are exactly right, so the loss should be 0:

```python
predicted = np.array([[1.0], [2.0], [3.0]])   # shape (3, 1)
target = np.array([1.0, 2.0, 3.0])            # shape (3,)

((predicted - target) ** 2).mean()            # 1.333…
```

Both arrays stretched to `(3, 3)`, and every prediction was compared with every target. NumPy sees nothing wrong.

> [!WARNING]
> Before you compute a loss, check that both sides have the same shape: `assert predicted.shape == target.shape`.

```check
The loss code above gives 1.33 for perfect predictions. Which change fixes it?
- [ ] Use np.vectorize, so that the pairs are compared one by one
- [ ] Add keepdims=True to the final mean
- [x] Subtract target from predicted[:, 0]
- [ ] Turn both arrays into floats of the same precision
> predicted[:, 0] has shape (3,), the same as target, so each prediction meets its own target. keepdims at the end comes too late: the 3 by 3 grid has already been made.
```

## Common mistakes

- **Expecting `np.vectorize` to be fast.** The NumPy documentation says it is provided for convenience and is essentially a loop.
- **Broadcasting into a huge array.** Comparing 10,000 items with each other makes 100 million results. As 8-byte numbers, that is 800 MB. Work in chunks instead.
- **Vectorising everything.** If each step depends on the one before, such as generating text token by token, a loop is the right tool.

# Objectives

- predict the result shape of two arrays, or say that they do not match
- fix a shape error with `keepdims` or an extra axis of size 1
- find a loss bug caused by silent broadcasting

# Exercise

Write `broadcast_shape(a, b)` for two shapes given as tuples. Line them up from the right, and treat a missing axis on the left as size 1. Two sizes match if they are equal or one of them is 1. A size of 1 stretches to the other size, even if that is 0, as in an empty batch. Return the combined shape as a tuple, or `None` if the shapes do not match.

```python starter
def broadcast_shape(a, b):
    # Compare the sizes from the right
    ...
```

```python solution
from itertools import zip_longest


def broadcast_shape(a, b):
    sizes = []
    for x, y in zip_longest(reversed(a), reversed(b), fillvalue=1):
        if x != y and 1 not in (x, y):
            return None
        sizes.append(y if x == 1 else x)
    return tuple(reversed(sizes))
```

```python checks
broadcast_shape((4, 3), (4, 1))  # => (4, 3)
broadcast_shape((4, 3), (3,))  # => (4, 3)
broadcast_shape((4, 3), (4,))  # => None
broadcast_shape((8, 1, 6), (7, 1))  # => (8, 7, 6)
broadcast_shape((), (2, 5))  # => (2, 5)
broadcast_shape((1, 3), (0, 3))  # => (0, 3)
```

# Hints

- Start at the last size of both shapes and move left. `reversed(a)` gives the sizes in that order.
- `zip` stops at the shorter shape, so it loses the axes on the left. `itertools.zip_longest` goes on, and its `fillvalue` stands in for the missing sizes.
- When one size is 1, the result takes the other one. `max` looks like a shortcut, but it gives 1 instead of 0 for an empty batch. You collect the sizes from right to left, so turn them round at the end.

# Learn more

- video | [Python NumPy Tutorial for Beginners](https://www.youtube.com/watch?v=QUT1VHiLmmI&t=95s) | freeCodeCamp.org | From 1:35: why NumPy is faster than lists.
- read | [Broadcasting](https://numpy.org/doc/stable/user/basics.broadcasting.html) | NumPy documentation | The exact rules, with a picture for each case.
