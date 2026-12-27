---
title: Masks and np.where
minutes: 13
keywords: boolean mask filter comparison fancy indexing integer array where and or not count condition
---

"Which days were above 25 degrees?" A slice cannot answer that, because warm days are not in a neat pattern. You need to select by a **condition**. In NumPy, a condition gives an array too, and that array does the selecting.

## A question for every value

```python run
import numpy as np

temps = np.array([19, 27, 31, 22, 26, 18, 25])
warm = temps > 25
temps, warm
```

`warm` has the same shape as `temps`, with True (drawn as 1) where the answer is yes. An array like this is a **mask**. Put it between the brackets, and you get the values where it is True:

```python run
print("warm days:", warm.sum(), "of", warm.size)
print("share:    ", warm.mean())
temps[warm], temps[temps < 20]
```

True counts as 1, so `sum` counts the warm days and `mean` gives their share. You will use this trick often.

**Try this**

- Change `temps[warm]` to `temps[~warm]`. The `~` turns every True into False and back.
- Change `temps < 20` to `temps == temps.max()`.

## Two conditions

Join conditions with `&` (and) or `|` (or), and put each one in its own brackets.

```python run
mild = (temps >= 20) & (temps <= 26)
extreme = (temps < 20) | (temps > 30)
mild, extreme, temps[mild]
```

The brackets are needed because `&` binds more tightly than `>=`. Without them, Python would try `20 & temps` first.

```check
x = np.array([1, 5, 8, 12]). What does `((x > 3) & (x < 10)).sum()` give?
- [ ] 13
- [x] 2
- [ ] 3
- [ ] [5, 8]
> The mask is [False, True, True, False], and summing it counts the Trues. The values themselves add up to 13: that would be `x[(x > 3) & (x < 10)].sum()`.
```

## Change only the matching values

A mask also works on the left of `=`. Suppose a broken sensor writes -99 when it has no reading:

```python run
raw = np.array([[21, -99, 24], [19, 22, -99]])
clean = raw.copy()
clean[clean == -99] = 0
raw, clean
```

`copy()` keeps the original safe. The next lesson explains why that line matters.

**Try this**

- Use the average of the good readings instead of 0: `raw[raw != -99].mean()`. The result is a decimal, and `clean` holds whole numbers. What happens to it? Fix it with `raw.astype(float)`.
- Look at `raw[raw > 0].shape`. Selecting with a mask gives one flat row, because the matching cells rarely form a rectangle.

## Choose between two values: np.where

`np.where(condition, a, b)` takes from `a` where the condition is True, and from `b` where it is False. The shape stays.

```python run
change = np.array([[3, -2, 5], [-4, 1, -1]])
change, np.where(change > 0, change, 0), np.where(change > 0, 1, -1)
```

**Try this**

- Write `np.where(change < 0, -change, change)`. Which well-known function did you just build?
- Write `np.where(change > 0)` with no other arguments. It gives the **positions** of the Trues: first all the row numbers, then all the column numbers.

## Pick by position: a list of indexes

An array or list of positions between the brackets is called **fancy indexing**. You may repeat positions and use any order.

```python run
names = np.array(["cat", "dog", "fox"])
labels = [2, 0, 0, 1]
print(names[labels])
colours = np.array([[9, 0, 0], [0, 9, 0], [0, 0, 9]])
colours, colours[labels]
```

The labels work as a lookup: one row out for each label in. A language model does this at its very first step, when it turns token numbers into rows of an embedding table.

```check
table has shape (1000, 64) and ids is an array with 5 whole numbers. What is the shape of `table[ids]`?
- [ ] (5,)
- [ ] (1000, 5)
- [x] (5, 64)
- [ ] (64,)
> Each number picks one row of 64 values, so 5 rows come out. The column axis was not touched.
```

## Break it on purpose

```python run
# raises ValueError
if temps > 25:
    print("It was warm")
```

`if` needs one yes or no, and the mask has seven. NumPy refuses to guess: did you mean **any** day, or **all** days? Say which: `(temps > 25).any()` or `(temps > 25).all()`. You get the same error when you write `and` instead of `&` between two masks.

## Common mistakes

- **`and`, `or`, `not` with arrays.** Use `&`, `|` and `~`.
- **Leaving out the brackets** around each condition.
- **A list of zeros and ones as a mask.** `x[[1, 0, 1]]` picks positions 1, 0 and 1. A mask must hold True and False.

# Objectives

- select and count values by a condition
- combine conditions with `&`, `|` and `~` without precedence errors
- decide between a mask, `np.where` and a list of positions

# Exercise

Write `clip_outliers(x, low, high)`. Values below `low` become `low`, and values above `high` become `high`. All other values stay. Return a new array of the same shape, and leave `x` unchanged. Do it with masks or `np.where`: `np.clip` exists, but build it yourself once.

```python starter
import numpy as np

def clip_outliers(x, low, high):
    x = np.array(x)
    return x
```

```python solution
import numpy as np

def clip_outliers(x, low, high):
    x = np.array(x)
    x = np.where(x < low, low, x)
    return np.where(x > high, high, x)
```

```python checks
clip_outliers([1, 5, 12], 2, 10)  # => [2, 5, 10]
clip_outliers([[0, 3], [9, -7]], 0, 5)  # => [[0, 3], [5, 0]]
clip_outliers([4, 5, 6], 0, 10)  # => [4, 5, 6]
```

# Hints

- Handle one side at a time.
- `np.where(x < low, low, x)` fixes the low side and keeps the rest.

# Learn more

- video | [Python NumPy For Your Grandma: Boolean Indexing](https://www.youtube.com/watch?v=8wSjVFvFOis) | GormAnalysis | Masks on one and two axes, in a few minutes.
- read | [Comparisons, Masks, and Boolean Logic](https://jakevdp.github.io/PythonDataScienceHandbook/02.06-boolean-arrays-and-masks.html) | Jake VanderPlas | Counts rainy days in a year of real data with nothing but masks.
- read | [Fancy Indexing](https://jakevdp.github.io/PythonDataScienceHandbook/02.07-fancy-indexing.html) | Jake VanderPlas | Picking by position, and combining it with slices.
