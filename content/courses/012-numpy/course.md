---
title: NumPy by Experiment
topic: NumPy
level: Beginner
description: Create, slice, combine and reshape arrays by running code, changing it and watching what happens, up to building your own photo filters.
tags: NumPy, Arrays, Python
---

# Quiz

## What does `[1, 2] * 3` give, and what does `np.array([1, 2]) * 3` give?

- [ ] Both give the values 3 and 6
- [x] The list is repeated three times, and the array becomes 3 and 6
- [ ] The list becomes 3 and 6, and the array is repeated three times
- [ ] The list gives an error, and the array becomes 3 and 6

> For a list, `* 3` means three copies end to end. Arrays do arithmetic on every value.

## `a = np.zeros(4, dtype=int)`, and then `a[1] = 2.7`. What is in a?

- [ ] [0, 2.7, 0, 0]
- [ ] [0, 3, 0, 0]
- [x] [0, 2, 0, 0]
- [ ] Only zeros, because the second line fails

> The array holds whole numbers and keeps its type. The value is cut to fit, not rounded, and there is no warning.

## Which call gives 0, 0.25, 0.5, 0.75 and 1?

- [x] `np.linspace(0, 1, 5)`
- [ ] `np.linspace(0, 1, 4)`
- [ ] `np.arange(0, 1, 0.25)`
- [ ] `np.arange(5) / 5`

> Five points have four gaps of 0.25, and linspace includes the end. arange leaves out the 1, and `np.arange(5) / 5` ends at 0.8.

## A table has one row per city and one column per month. You want one row per month. What do you use?

- [ ] `table.reshape(12, -1)`
- [ ] `table.ravel()`
- [ ] `table[::-1]`
- [x] `table.T`

> The rows and columns swap their meaning. `reshape(12, -1)` can give the same shape, but it keeps the reading order, so values of one city would spread over several months.

## x has shape (10, 6). What is the shape of `x[3, 1:4]`?

- [x] (3,)
- [ ] (1, 3)
- [ ] (4,)
- [ ] (3, 3)

> The number 3 removes the row axis. The slice takes columns 1, 2 and 3.

## How do you count the values in x that lie between 5 and 10?

- [ ] `len(x > 5 and x < 10)`
- [ ] `x[(x > 5) & (x < 10)].sum()`
- [x] `((x > 5) & (x < 10)).sum()`
- [ ] `(x > 5 & x < 10).sum()`

> Summing the mask counts its Trues. The second option adds up the values themselves. `and` does not work on arrays, and without brackets `&` is applied first.

## `b = a[2:5]`, and then `b += 1`. What happens to a?

- [ ] Nothing, because b is a separate array
- [x] Positions 2, 3 and 4 of a also go up by 1
- [ ] All of a goes up by 1
- [ ] Nothing, because `+=` always makes a new array

> A slice is a view on the same memory, and `+=` writes into that memory. `b = b + 1` would have left a alone.

## The result of a long calculation is nan. What is the best first step?

- [ ] Replace nan with 0 and go on
- [ ] Run the calculation again with another seed
- [ ] Change the dtype to a whole-number type
- [x] Check the steps with `np.isnan(...).any()` to find where it first appears

> One nan spreads through every sum it touches, so the place where you see it is rarely the place where it started. Replacing it hides the cause.

## prices has shape (7, 24): 7 days, 24 hours. What does `prices.mean(axis=0)` tell you?

- [ ] The average price of each day, as 7 numbers
- [x] The average price at each hour of the day, as 24 numbers
- [ ] The average of the first day, as one number
- [ ] The average over the whole week, as one number

> Axis 0, the days, disappears. One number for each of the 24 hours is left.

## a has shape (6, 1) and b has shape (4,). What is the shape of a + b?

- [ ] (6, 1)
- [ ] It fails, because 1 and 4 are different
- [x] (6, 4)
- [ ] (4, 6)

> Lined up on the right, 1 meets 4 and stretches. The missing size of b counts as 1 and stretches to 6.

## You want to divide each row of a (5, 3) array by its own sum. Which line is right?

- [ ] `x / x.sum(axis=1)`
- [ ] `x / x.sum(axis=0)`
- [ ] `x / x.sum(keepdims=True)`
- [x] `x / x.sum(axis=1, keepdims=True)`

> keepdims leaves the shape (5, 1), so each total stands next to its row. Without it the shapes (5, 3) and (5,) do not fit. `axis=0` runs, but divides by the column totals.

## scores and names are two arrays in the same order. Which line gives the names from the highest score to the lowest?

- [x] `names[np.argsort(-scores)]`
- [ ] `np.sort(names)[::-1]`
- [ ] `names[np.sort(-scores)]`
- [ ] `names[scores.argmax()]`

> argsort gives positions, and the minus sign puts the highest score first. `np.sort(-scores)` gives values, which cannot be used as positions.

## You estimate a chance with 1,000 random trials and want the error to be 10 times smaller. How many trials do you need?

- [ ] About 3,000
- [ ] About 10,000
- [x] About 100,000
- [ ] Still 1,000, with a better seed

> The error shrinks with the square root of the number of trials, so 10 times smaller takes 100 times as many.

## x has shape (32, 10) and W has shape (10, 4). What do `x @ W` and `x * W` do?

- [ ] Both give shape (32, 4)
- [x] `x @ W` gives shape (32, 4), and `x * W` fails
- [ ] `x @ W` fails, and `x * W` gives shape (32, 4)
- [ ] `x @ W` gives shape (10, 10), and `x * W` fails

> For @ the inner sizes, 10 and 10, match and disappear. For * the shapes are lined up on the right, and 10 does not fit 4.

## A uint8 photo has a pixel value of 250. You add `np.uint8(10)` to it. What do you get?

- [ ] 260
- [ ] 255
- [ ] An error
- [x] 4

> uint8 holds 0 to 255 and then starts again at 0, so 260 becomes 4. Convert to a larger type, add, clip to 255 and convert back.
