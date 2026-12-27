---
title: Indexing and slicing
minutes: 12
keywords: index slice start stop step negative index row column select assign subarray
---

A table has 1,000 rows and 20 columns, and you need the last three columns of every second row. With lists that is a loop inside a loop. With an array it is `table[::2, -3:]`. This lesson makes that line readable.

## Along one axis

Positions count from 0. Negative positions count from the end. A slice `start:stop:step` leaves out the stop.

```python run
import numpy as np

a = np.arange(10, 20)
print(a[0], a[3], a[-1])
a, a[2:5], a[::2], a[::-1]
```

Leave out a part, and it means "from the start", "to the end" or "every one". So `a[:3]` is the first three and `a[-3:]` the last three.

**Try this**

- Change `a[2:5]` to `a[-3:]`, then to `a[:-3]`. One takes the last three, the other everything else.
- Change it to `a[7:99]`. A slice that runs past the end stops at the end, without an error.

## One entry for each axis

With two axes, write two entries with a comma between them: rows first, then columns. In this table each value tells you its place: 23 is row 2, column 3.

```python run
t = np.array([
    [ 0,  1,  2,  3,  4],
    [10, 11, 12, 13, 14],
    [20, 21, 22, 23, 24],
    [30, 31, 32, 33, 34],
])
print(t[2, 3])
t[1:3, ::2], t[:, 1], t[-1]
```

A lone `:` means "all of this axis". So `t[:, 1]` is column 1, from every row. If you leave the columns out, you get whole rows.

Now build your own. Type any index or slice, or press a cell, a row number or a column number:

```widget
array-indexing
```

**Try this in the widget**

- Take the last two columns of all rows. Then the four corners, with a step of 3 for the rows and 4 for the columns.
- Turn the table upside down, then left to right, then both.
- Compare rows `1` with rows `1:2`. The same values light up, and the shape differs.

## A number removes an axis, a slice keeps it

```python run
print(t[1, :].shape, t[1:2, :].shape)
t[1, :], t[1:2, :]
```

Both hold the values of row 1. The index `1` gives a plain row with one axis. The slice `1:2` gives a table that happens to have one row. The difference matters as soon as the next step expects a table.

```check
x has shape (6, 8). What is the shape of `x[2:5, 0]`?
- [ ] (3, 1)
- [x] (3,)
- [ ] (4,)
- [ ] (3, 8)
> The slice 2:5 takes rows 2, 3 and 4, so 3 values. The index 0 removes the column axis. Write `x[2:5, 0:1]` if you need (3, 1).
```

## Write into a slice

A slice also works on the left of `=`. That turns an array into a canvas:

```python run
canvas = np.zeros((9, 9))
canvas[1:-1, 1:-1] = 1
canvas[3:6, 3:6] = -1
canvas[4, :] = 0.5
canvas
```

Each line paints a rectangle over the one before.

**Try this**

- Paint column 4 too, to make a cross.
- Add `canvas[::2, ::2] = 1` as the last painting step. Where do the dots land?
- Make the frame thicker by changing the first painting line.

```check
canvas = np.zeros((4, 4)), then canvas[1:, 2] = 5. How many cells hold a 5?
- [ ] 1
- [ ] 2
- [x] 3
- [ ] 6
> Rows 1, 2 and 3, but only column 2. With `canvas[1:, 2:]` it would be 3 rows and 2 columns, so 6.
```

## Break it on purpose

```python run
# raises IndexError
t[4, 0]
```

The table has 4 rows, numbered 0 to 3. The message names the axis and its size, which is what you need when the index came from a calculation. Slices are more forgiving: change it to `t[4:, 0]`, and you get an empty array, with no error. An empty result that nobody notices can be worse than an error.

## Common mistakes

- **`t[1][3]` for `t[1, 3]`.** It works for single cells, but `t[:][3]` is **row** 3, not column 3. Put both entries in one pair of brackets.
- **Forgetting that the stop is left out.** `a[2:5]` has 5 - 2 = 3 values.
- **Mixing up rows and columns.** The first entry goes down, the second goes across.

# Objectives

- select rows, columns and blocks with one pair of brackets
- predict the shape of a selection that mixes numbers and slices
- change part of an array by assigning to a slice

# Exercise

Write `frame(height, width)`. It returns an array of zeros with that shape and ones along all four edges. Height and width are at least 1.

```python starter
import numpy as np

def frame(height, width):
    a = np.zeros((height, width))
    # Paint the edges
    return a
```

```python solution
import numpy as np

def frame(height, width):
    a = np.ones((height, width))
    a[1:-1, 1:-1] = 0
    return a
```

```python checks
frame(3, 3)  # => [[1, 1, 1], [1, 0, 1], [1, 1, 1]]
frame(4, 5)  # => [[1, 1, 1, 1, 1], [1, 0, 0, 0, 1], [1, 0, 0, 0, 1], [1, 1, 1, 1, 1]]
frame(2, 3)  # => [[1, 1, 1], [1, 1, 1]]
frame(1, 1)  # => [[1]]
```

# Hints

- You can paint four edges, or fill everything and clear the middle.
- `1:-1` leaves out the first and the last.

# Learn more

- video | [Python NumPy For Your Grandma: Indexing Multidimensional Arrays](https://www.youtube.com/watch?v=jc-3q2dF9uk) | GormAnalysis | The same rules on 2-D and 3-D arrays.
- read | [Indexing on ndarrays](https://numpy.org/doc/stable/user/basics.indexing.html) | NumPy | The full rules. Read "Slicing and striding" first.
