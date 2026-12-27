---
title: Sums and averages along an axis
minutes: 13
keywords: axis sum mean max min argmax argmin keepdims reduction aggregate rows columns std cumsum
---

Three shops, four days, twelve sales figures. "What is the total per shop?" and "What is the total per day?" need the same function on the same table. One small argument decides which question you answer: `axis`. Get it wrong, and you still get numbers that look fine.

## One question, three answers

```python run
import numpy as np

# rows are shops, columns are days
sales = np.array([
    [3, 1, 4, 0],
    [2, 7, 1, 2],
    [4, 1, 7, 4],
])
print("all:", sales.sum())
sales, sales.sum(axis=0), sales.sum(axis=1)
```

The rule: **the axis you name is the axis that disappears.**

- `sales` has shape `(3, 4)`: 3 shops, 4 days.
- `sum(axis=0)` removes the 3. The shops are added together, and 4 day totals remain.
- `sum(axis=1)` removes the 4. The days are added together, and 3 shop totals remain.

Watch the cells collapse, and press a result to see what went into it:

```widget
array-axis
```

> [!WARNING]
> "Axis 0 is the rows, so `axis=0` gives one result per row" is the usual mistake. It is the other way round: axis 0 is what you **lose**. Ask "which size do I want to be gone?"

**Try this**

- Change both sums to `mean`, then to `max`. The shapes stay the same.
- Swap the 0 and the 1. Before you run it, say which of the two results will have 4 values.

```check
marks has shape (30, 5): 30 students, 5 exams. You want each student's average. What do you write?
- [ ] `marks.mean(axis=0)`
- [x] `marks.mean(axis=1)`
- [ ] `marks.mean()`
- [ ] `marks.mean(axis=30)`
> The exams should disappear, and they are axis 1. That leaves shape (30,), one number per student. `axis=0` gives the average of each exam.
```

## Where is the largest? argmax

`max` gives the largest value, and `argmax` gives its **position**.

```python run
print("best day of each shop: ", sales.argmax(axis=1))
print("best shop of each day: ", sales.argmax(axis=0))
print("position in the whole: ", sales.argmax())
sales.max(axis=1), sales.argmax(axis=1)
```

A classifier works like this. It gives one score per class for each image, and `scores.argmax(axis=1)` is the list of predicted classes.

**Try this**

- Give shop 0 a 4 on day 0 as well, in the first block. When two values tie, `argmax` returns the first. Run both blocks again.
- `sales.argmax()` counted along the flattened array. Add `print(np.unravel_index(sales.argmax(), sales.shape))` to get the row and column.

## Keep the axis: keepdims

Now a natural next step: which share of its own sales did each shop make on each day? Divide every row by its total.

```python run
totals = sales.sum(axis=1, keepdims=True)
share = sales / totals
print(totals.shape)
print(share.sum(axis=1))
totals, share
```

`keepdims=True` leaves a 1 where the axis was. The totals form a column with shape `(3, 1)`, so each one stands next to its own row. Every row of `share` adds up to 1, apart from rounding.

**Try this**

- Use `axis=0` for the totals instead. Now each **column** adds up to 1: change the check to `share.sum(axis=0)`.
- Change the division to `sales - sales.mean(axis=1, keepdims=True)`. Which days were better than usual for each shop?

```check
x has shape (8, 10, 64). What is the shape of `x.sum(axis=1, keepdims=True)`?
- [ ] (8, 64)
- [ ] (10,)
- [x] (8, 1, 64)
- [ ] (1, 10, 1)
> Axis 1, with size 10, is summed away, and keepdims leaves a 1 in its place. Without keepdims it would be (8, 64).
```

## More than one axis, and running totals

```python run
video = np.arange(24).reshape(2, 3, 4)
print(video.mean(axis=(1, 2)))
print(video.mean(axis=-1).shape)
sales.cumsum(axis=1), sales.min(axis=0)
```

A tuple removes several axes at once: here, the average brightness of each of 2 small frames. `axis=-1` is the last axis, however many there are. `cumsum` is the exception to the rule: it keeps every step of the running total, so no axis disappears.

**Try this**

- Predict the shape of `video.sum(axis=0)`, then print it.
- Read the last column of the running totals. Where have you seen those three numbers before?

## Break it on purpose

Here is the share calculation without `keepdims`:

```python run
# raises ValueError
sales / sales.sum(axis=1)
```

The totals have shape `(3,)`, a plain row. NumPy tries to match its 3 values with the 4 columns, and they do not fit. This is the lucky case. If there were 4 shops and 4 days, the code would run and divide by the wrong totals. Fix it with `keepdims=True`.

## Common mistakes

- **Forgetting `axis`.** You get one number for everything, and a later step may accept it silently.
- **Taking `argmax` for the value.** It is a position. `x[x.argmax()]` is the value.
- **Averaging averages.** The mean of shop averages is the overall mean only when every shop has the same number of values.

# Objectives

- choose the axis that answers a question, and predict the shape of the result
- use `argmax` to turn scores into choices
- use `keepdims` to divide each row by its own total

# Exercise

Write `standardise(x)` for a 2-D array with one row per person and one column per feature. For each **column**, subtract its mean and divide by its standard deviation (`std`). If a column has a standard deviation of 0, all its results are 0. Return an array with the same shape as `x`.

```python starter
import numpy as np

def standardise(x):
    x = np.array(x, dtype=float)
    return x - x.mean()
```

```python solution
import numpy as np

def standardise(x):
    x = np.array(x, dtype=float)
    spread = x.std(axis=0, keepdims=True)
    return (x - x.mean(axis=0, keepdims=True)) / np.where(spread == 0, 1, spread)
```

```python checks
standardise([[1, 10], [3, 30]])  # => [[-1, -1], [1, 1]]
standardise([[2, 5], [4, 5], [6, 5]]).shape  # => (3, 2)
standardise([[0, 5], [4, 5]])  # => [[-1, 0], [1, 0]]
np.round(standardise([[1, 0], [2, 0], [3, 9]]), 2)  # => [[-1.22, -0.71], [0, -0.71], [1.22, 1.41]]
```

# Hints

- One mean per column means that the rows disappear. Which axis is that?
- A constant column gives 0 / 0. After you subtract the mean it holds only zeros, so any divisor other than 0 will do.
- `np.where(spread == 0, 1, spread)` swaps the zeros for ones.

# Learn more

- video | [NumPy Axis Explained](https://www.youtube.com/watch?v=vosK8an8SOA) | YouTube | A second explanation of sum, mean and max along each axis.
- read | [numpy.mean](https://numpy.org/doc/stable/reference/generated/numpy.mean.html) | NumPy | The exact meaning of `axis` and `keepdims`, with short examples at the end.
