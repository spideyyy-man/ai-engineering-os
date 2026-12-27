---
title: Shape and reshape
minutes: 12
keywords: reshape ravel flatten transpose T newaxis -1 axes dimensions reading order
---

A sensor sends 24 readings in one long line: 4 per day, for 6 days. "What was the average on day 3?" is an awkward question for a line, and an easy one for a table with a row per day. The numbers are the same. Only the **shape** has to change.

## Fold a row into a table

`reshape` keeps the values and moves the row breaks.

```python run
import numpy as np

line = np.arange(12)
line, line.reshape(3, 4), line.reshape(4, 3)
```

The values are laid out in **reading order**: left to right, then the next row, like words on a page.

**Try this**

- Change `(4, 3)` to `(2, 6)`, then to `(12, 1)`. Follow the colours from cold to warm.
- Change it to `(2, 2, 3)`. That is 2 blocks, each with 2 rows and 3 columns.

## Let NumPy count: -1

One size may be `-1`, which means "work this one out".

```python run
readings = np.arange(24)
days = readings.reshape(-1, 4)
print(days.shape)
days, days.reshape(-1)
```

24 values in rows of 4 make 6 rows. `reshape(-1)` flattens any array back into one row, and `ravel()` does the same.

**Try this**

- Change the first line to `np.arange(32)`. The code still works, with 8 days. That is why people write `-1` instead of 6.
- Change `(-1, 4)` to `(4, -1)`. It runs, but one row is no longer one day.

## Turning is not reshaping

`.T` is the **transpose**: rows become columns. The transpose of a `(3, 4)` array has shape `(4, 3)`, and so has `reshape(4, 3)`. Are they the same?

```python run
a = np.arange(12).reshape(3, 4)
a, a.T, a.reshape(4, 3)
```

Look down the first column of `a.T`: 0, 1, 2, 3 is the first row of `a`, stood on its end. In the reshaped array those values still run along the row and spill into the next one. Compare the two moves:

```widget
array-reshape
```

This is one of the most common silent bugs with arrays. The shape is right, no error appears, and almost every number is in the wrong place. Use `.T` to swap what rows and columns **mean**. Use `reshape` to group the same sequence differently.

```check
`marks` has shape (2, 30): 2 exams, 30 students. You want one row per student with their 2 marks. What do you write?
- [ ] `marks.reshape(30, 2)`
- [x] `marks.T`
- [ ] `marks.ravel()`
- [ ] `marks.reshape(-1, 2)`
> Rows and columns must swap their meaning, so transpose. Both reshapes give the shape (30, 2), but the first row would hold the marks of students 0 and 1 in exam 0.
```

## Axes of size 1

A plain row has one axis. To get a column, you need two axes, and the second has size 1.

```python run
row = np.array([1, 2, 3])
column = row.reshape(-1, 1)
print(row.shape, column.shape, row[np.newaxis, :].shape)
row, column
```

`np.newaxis` adds an axis of size 1 where you put it. Both ways are common. The lesson on broadcasting shows why you would want this.

**Try this**

- End with `row.T`. Nothing changes: with only one axis, there is nothing to swap.
- End with `column.T`. What is its shape? Check the line under the drawing.

```check
x has shape (4, 5, 6). What is the shape of `x.reshape(4, -1)`?
- [ ] (4, 5, 6)
- [ ] (4, 11)
- [x] (4, 30)
- [ ] (4, 120)
> x holds 4 x 5 x 6 = 120 values, and 120 / 4 = 30. This is how a batch of 4 small images, 5 by 6, becomes 4 flat rows.
```

## Break it on purpose

```python run
# raises ValueError
np.arange(12).reshape(5, -1)
```

12 values do not fill 5 equal rows, so no number can replace the `-1`. The error writes it as `newaxis`, which is confusing: it is just your `-1`. When you see this message, print `a.size` and check which sizes divide it. Change the 5 to a 6 and run again.

## Common mistakes

- **Reshaping where you should transpose.** If the values must keep their place in a row or column, use `.T`.
- **Two `-1`s.** NumPy can work out only one unknown size.
- **`a.reshape(3, 4)` on its own line.** It returns a new array and leaves `a` as it was. Write `a = a.reshape(3, 4)`.

# Objectives

- predict where each value goes when you reshape an array
- use `-1` so that code works for any number of rows
- choose between `reshape` and `.T`

# Exercise

A sensor sends its readings in one flat list, `per_day` readings for each day, in order of time. Write `by_hour(readings, per_day)`. It returns an array with one row for each reading time and one column for each day. So row 0 holds the first reading of every day. The number of readings is always a multiple of `per_day`.

```python starter
import numpy as np

def by_hour(readings, per_day):
    a = np.array(readings)
    # First give each day its row. Then...
    return a
```

```python solution
import numpy as np

def by_hour(readings, per_day):
    return np.array(readings).reshape(-1, per_day).T
```

```python checks
by_hour([1, 2, 3, 4, 5, 6], 3)  # => [[1, 4], [2, 5], [3, 6]]
by_hour([1, 2, 3, 4, 5, 6], 2)  # => [[1, 3, 5], [2, 4, 6]]
by_hour(range(12), 4).shape  # => (4, 3)
by_hour([7, 8], 2)  # => [[7], [8]]
```

# Hints

- Do it in two steps. The first step gives one row per day.
- `reshape(-1, per_day)` keeps the reading order, which is right for the first step only.
- Rows and columns then have to swap.

# Learn more

- video | [Python NumPy For Your Grandma: reshape()](https://www.youtube.com/watch?v=m_rYwLN3kJY) | GormAnalysis | Reshaping and reading order, drawn step by step.
- read | [A Visual Intro to NumPy and Data Representation](https://jalammar.github.io/visual-numpy/) | Jay Alammar | Drawings of transposing and reshaping, and how text, sound and images become arrays.
