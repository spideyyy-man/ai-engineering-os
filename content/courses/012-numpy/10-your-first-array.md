---
title: Your first array
minutes: 10
keywords: ndarray np.array import numpy shape ndim size list versus array element-wise
---

You have three prices in a Python list and want to double them. `prices * 2` looks right, and it runs. Run it and see what a list makes of it.

```python run
prices = [10, 20, 30]
prices * 2
```

The list was repeated. To a list, `* 2` means "two of these". Data work needs the other meaning: multiply every number. That is what a NumPy **array** does.

## A list becomes an array

NumPy is usually imported under the short name `np`. The first run downloads it, so give it a few seconds.

```python run
import numpy as np

prices = np.array([10, 20, 30])
prices, prices * 2, prices + 5
```

Each array is drawn as a row of cells. Zero is grey, positive numbers are orange, and negative numbers are blue. The further a number is from zero, the stronger the colour, compared with the other numbers in the same array. Point at a cell to see its position.

**Try this**

- Change `prices + 5` to `prices - 20`. One cell turns blue, one grey and one stays orange.
- Change it to `prices * prices`. Two arrays of the same length are combined position by position.
- Add a fourth price to the list. Nothing else has to change.

> [!TIP]
> Before you press Run, say what you expect. You learn the most when the screen disagrees with you. The blocks on a page share their variables. If a change ends in an error, press **Undo my changes** before you go on, because later blocks need the earlier ones.

```check
What does `np.array([1, 2, 3]) + np.array([10, 20, 30])` give?
- [ ] The six values 1, 2, 3, 10, 20, 30
- [x] The three values 11, 22, 33
- [ ] The single value 66
- [ ] An error, because both sides are arrays
> Arrays are added position by position: 1 + 10, 2 + 20, 3 + 30. Joining end to end is what `+` does to lists.
```

## Rows and columns

A list of lists becomes an array with rows and columns. Here two people counted their steps, in thousands, for three days.

```python run
steps = np.array([
    [4, 9, 6],
    [8, 2, 7],
])
steps, steps - 6
```

In the second array, the colours answer a question at a glance: which days were under 6,000 steps?

**Try this**

- Add a third row, such as `[5, 5, 5]`. Remember the comma.
- Change `steps - 6` to `steps * -1`. The numbers flip sign, and so do the colours.

## Ask an array about itself

Three questions help with any array, however large:

```python run
print("shape:", steps.shape)
print("ndim: ", steps.ndim)
print("size: ", steps.size)
```

- **`shape`** is the size along each axis. `(2, 3)` means 2 rows and 3 columns. Rows always come first.
- **`ndim`** is the number of axes. A plain row has 1, a table has 2.
- **`size`** is the number of values: 2 x 3 = 6.

The shape of `prices` is `(3,)`. The comma is how Python writes a tuple with one item. It means one axis with 3 values, so there are no rows or columns yet.

**Try this**

- Replace `steps` with `prices` in all three lines. Predict each answer first.
- Print `len(steps)`. It is the size of the first axis only, which is a common surprise.

```check
An array holds 5 students with 3 marks each, one student per row. What are its shape and size?
- [ ] Shape (3, 5) and size 15
- [ ] Shape (5, 3) and size 8
- [x] Shape (5, 3) and size 15
- [ ] Shape (15,) and size 15
> Rows come first, and there is one row per student: (5, 3). The size multiplies the axes, 5 x 3 = 15.
```

## Why not just use lists?

| | List | Array |
|---|---|---|
| `x * 2` | repeats the list | doubles every value |
| Contents | anything, mixed | one type of value |
| Rows | may have different lengths | all have the same length |
| Large numeric work | slow: Python visits each item | fast: one call to compiled code |

Use a list for a handful of mixed things, or one that keeps growing. Use an array for numbers you want to calculate with.

## Break it on purpose

An array is a full rectangle. This one has a gap:

```python run
# raises ValueError
broken = np.array([
    [4, 9, 6],
    [8, 2],
])
broken
```

The message calls it an **inhomogeneous shape**: row 1 has 2 values where row 0 has 3. You will meet it when a file has a missing value. Add a third number to the second row, and it runs.

## Common mistakes

- **Expecting list behaviour.** `+` adds arrays and does not join them. Joining has its own function, later in this course.
- **`np.array(1, 2, 3)`** instead of `np.array([1, 2, 3])`. The values go in one list.
- **Reading a shape backwards.** `(2, 3)` is 2 rows and 3 columns.

# Objectives

- turn a list, or a list of lists, into an array
- predict what `+` and `*` do to a list and to an array
- read the shape, number of axes and size of an array

# Exercise

A shop sends its prices in pounds, as a list of lists with one row per product. Write `to_pence(rows)`. It returns an array of the same shape with every price multiplied by 100.

```python starter
import numpy as np

def to_pence(rows):
    # rows is a list of lists
    return rows
```

```python solution
import numpy as np

def to_pence(rows):
    return np.array(rows) * 100
```

```python checks
to_pence([[1, 2], [3, 4]])  # => [[100, 200], [300, 400]]
to_pence([[0.5, 1.25, 3]])  # => [[50, 125, 300]]
to_pence([[2], [4], [6]]).shape  # => (3, 1)
```

# Hints

- What does `* 100` do to a list? Turn `rows` into something else first.
- `np.array(rows)` keeps the rows and columns.

# Learn more

- video | [Python NumPy Tutorial for Beginners](https://www.youtube.com/watch?v=QUT1VHiLmmI) | freeCodeCamp | A full walk through the basics if you like to watch someone type.
- read | [NumPy: the absolute basics for beginners](https://numpy.org/doc/stable/user/absolute_beginners.html) | NumPy | The official first guide. Its opening sections cover the same ground as this lesson.
