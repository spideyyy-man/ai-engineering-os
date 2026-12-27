---
title: Views and copies
minutes: 10
keywords: view copy memory shares_memory base in-place mutation bug slice function argument read-only
---

You take the first row of a table, change it, and print the table to compare. The table has changed too. No error, no warning, and an hour of looking for the bug. This lesson is that hour, in ten minutes.

## A slice is a window

```python run
import numpy as np

table = np.arange(12).reshape(3, 4)
top = table[0]
top[:] = 99
top, table
```

You only wrote to `top`, and yet row 0 of `table` is 99 as well. A slice does not copy the values. It is a **view**: a window onto the same memory. NumPy does this because a window costs almost nothing, even onto a billion values.

With a list, `numbers[0:4]` would have been a copy. The two look alike and act differently.

**Try this**

- Change `table[0]` to `table[0].copy()`. Now only `top` changes.
- Keep the view and write `top = top + 1` instead of `top[:] = 99`. The table stays as it was: `+` makes a new array, and `=` gives it the old name.

## Which operations share memory?

`np.shares_memory` tells you.

```python run
a = np.arange(12)
for name, b in {
    "a[2:6]": a[2:6],
    "a.reshape(3, 4)": a.reshape(3, 4),
    "a.reshape(3, 4).T": a.reshape(3, 4).T,
    "a[[2, 3, 4]]": a[[2, 3, 4]],
    "a[a > 5]": a[a > 5],
    "a + 0": a + 0,
    "a.copy()": a.copy(),
}.items():
    print(f"{name:20}", "view" if np.shares_memory(a, b) else "copy")
```

| You get a view from | You get a copy from |
|---|---|
| slices, single indexes of a table | masks and lists of positions |
| `.T`, and `reshape` where possible | calculations such as `a + 1` |
| `np.newaxis`, `ravel` where possible | `.copy()`, `.flatten()`, `astype` |

The pattern: a view needs the values at regular steps in memory. A slice has regular steps. A mask does not, so its values have to be collected into a new array.

```check
b = a[a > 0], and then b[0] = -1. Does a change?
- [ ] Yes, because every kind of indexing gives a view
- [x] No, because selecting with a mask makes a copy
- [ ] Yes, but only the first positive value
- [ ] No, because b[0] = -1 only gives b a new name
> A mask collects its values into a new array, so b has its own memory. Writing to a directly, `a[a > 0] = -1`, does change a, because no selection is stored in between.
```

## When a view is what you want

Views let you work on part of an array in place, without putting it back afterwards.

```python run
page = np.zeros((8, 8))
corner = page[:4, :4]
corner += 1
corner[1:3, 1:3] = -1
page
```

`corner += 1` changes the values where they are, so it shows in `page`. `corner = corner + 1` would not.

**Try this**

- Change `corner += 1` to `corner = corner + 1`, and run it. The page stays empty.
- Make a second view, `page[::2, 4:]`, and add 1 to it.

## Functions can change your data

An array passed to a function is not copied. A careless function changes the caller's data:

```python run
def halve(x):
    x /= 2
    return x

original = np.array([8.0, 4.0, 2.0])
result = halve(original)
original, result
```

Both arrays are halved: they are the same array. Write `return x / 2`, and the original survives.

```check
Which function leaves the caller's array alone?
- [ ] `def f(x): x[x < 0] = 0; return x`
- [ ] `def f(x): x -= x.mean(); return x`
- [x] `def f(x): x = x - x.mean(); return x`
- [ ] `def f(x): x[:] = x - x.mean(); return x`
> `x - x.mean()` builds a new array, and `x =` gives only the local name to it. The other three write into the memory that the caller also uses.
```

## Break it on purpose

You can lock an array. Then a careless write becomes an error instead of a silent bug.

```python run
# raises ValueError
prices = np.array([10.0, 20.0, 30.0])
prices.flags.writeable = False
view = prices[:2]
view[0] = 0
```

A view of a locked array is locked too. Take `prices[:2].copy()`, and you may write again.

## When to copy

Copying everything "to be safe" is slow and uses memory. Copy when **both** are true: you are going to write into the array, and somebody still needs the old values. If you only read, a view is fine.

## Common mistakes

- **Keeping a small slice of a huge array.** The view keeps all of the huge array in memory. Copy the slice, and the rest can be freed.
- **Trusting `b = a`.** That is not even a view: it is a second name for the same array.

# Objectives

- predict whether an operation gives a view or a copy
- find and fix a bug where a function changes its caller's data
- decide when a copy is worth its cost

# Exercise

Write `without_row(table, i)`. It returns a copy of `table` in which every value in row `i` is 0. The array that was passed in must stay as it was. The checks look at both.

```python starter
import numpy as np

def without_row(table, i):
    result = table
    result[i] = 0
    return result

def before_and_after(rows, i):
    # Used by the checks. Leave it as it is.
    table = np.array(rows)
    return [table, without_row(table, i), table]
```

```python solution
import numpy as np

def without_row(table, i):
    result = table.copy()
    result[i] = 0
    return result

def before_and_after(rows, i):
    # Used by the checks. Leave it as it is.
    table = np.array(rows)
    return [table, without_row(table, i), table]
```

```python checks
without_row(np.array([[1, 2], [3, 4]]), 0)  # => [[0, 0], [3, 4]]
before_and_after([[1, 2], [3, 4]], 1)  # => [[[1, 2], [3, 4]], [[1, 2], [0, 0]], [[1, 2], [3, 4]]]
before_and_after([[5], [6], [7]], -1)[2]  # => [[5], [6], [7]]
```

# Hints

- `result = table` gives the same array a second name.
- Only one line has to change.

# Learn more

- video | [Python NumPy For Your Grandma: View vs Copy](https://www.youtube.com/watch?v=ubntlkO8yro) | GormAnalysis | When indexing gives a view and when it copies.
- read | [Copies and views](https://numpy.org/doc/stable/user/basics.copies.html) | NumPy | A short official page, with the `base` attribute as another way to find out.
