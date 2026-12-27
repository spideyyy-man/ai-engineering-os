---
title: Making arrays, and what they hold
minutes: 13
keywords: arange linspace zeros ones full eye dtype astype int32 int64 float64 truncation data type
---

Typing `[0, 1, 2, 3, …]` works for ten values. A blank image has a million. NumPy can fill an array for you, and each way of filling picks a type for the values. Miss that type, and NumPy can drop your decimals without a word.

## Counting: arange

`np.arange(start, stop, step)` counts like Python's `range`. The stop is not included.

```python run
import numpy as np

np.arange(8), np.arange(2, 10, 2), np.arange(5, -5, -1)
```

**Try this**

- Change the last one to `np.arange(5, -6, -1)`. Which value is new?
- Change `np.arange(8)` to `np.arange(3, 8)`. How many values do you expect?

## Dividing a range: linspace

`np.linspace(start, stop, n)` gives `n` values with equal gaps. Here the stop **is** included.

```python run
np.linspace(0, 1, 5), np.linspace(-1, 1, 9)
```

Use `arange` when you know the step, and `linspace` when you know how many values you want. For steps such as 0.1, prefer `linspace`: rounding can make `arange` return one value more than you expect.

**Try this**

- Change the first one to `np.linspace(0, 1, 4)`. The gaps are now a third, because 4 points have 3 gaps between them.
- Change the second one to `np.linspace(-1, 1, 24)` to see a smooth scale from cold to warm.

```check
You want the points 0, 10, 20, … up to and including 100. Which call gives them?
- [ ] `np.arange(0, 100, 10)`
- [ ] `np.linspace(0, 100, 10)`
- [x] `np.linspace(0, 100, 11)`
- [ ] `np.arange(0, 100, 11)`
> There are 10 gaps of 10, so 11 points. `np.arange(0, 100, 10)` stops at 90, and 10 points would leave gaps of about 11.1.
```

## Blank arrays: zeros, full, eye

```python run
np.zeros((3, 4)), np.full((3, 4), 7), np.eye(4)
```

- `np.zeros(shape)` is a blank page to fill in later. `np.ones(shape)` is the same with ones.
- `np.full(shape, value)` repeats one value.
- `np.eye(n)` has ones on the diagonal. It is the identity matrix: multiplying by it changes nothing.

**Try this**

- Give `zeros` the shape `(2, 3, 4)`. You get 2 blocks of 3 rows and 4 columns.
- Combine them: `np.eye(4) * 5 - 1`. Predict the diagonal and the rest.

## One type for all values

Look at the line under each drawing. It ends in `int32` or `float64`. That is the **dtype**, the type that every value in the array shares.

```python run
whole = np.array([1, 2, 3])
mixed = np.array([1, 2, 3.5])
print(whole.dtype, mixed.dtype, np.zeros(3).dtype, (whole > 1).dtype)
whole, mixed, whole > 1
```

One decimal in the list makes the whole array decimal. `np.zeros` gives decimals too. A comparison gives `bool`: true is drawn as 1 and false as 0.

| dtype | Holds | You meet it in |
|---|---|---|
| `int32`, `int64` | whole numbers | counts, positions, labels |
| `float64` | decimals, about 16 digits | most calculations |
| `float32` | decimals, about 7 digits, half the memory | neural networks |
| `uint8` | whole numbers from 0 to 255 | images |
| `bool` | true or false | filters |

> [!NOTE]
> Whole numbers are `int32` here, because Python in the browser is a 32-bit program. On a normal computer they are `int64`, and random whole numbers are `int64` here too. An `int32` goes up to about 2.1 billion, and a sum or product beyond that wraps round to a wrong number without an error.

## The type can eat your decimals

An array never changes its type to fit a new value. The value has to fit the array.

```python run
temps = np.array([20, 21, 22])
temps[0] = 20.9
fixed = temps.astype(float)
fixed[1] = 21.9
temps, fixed
```

The first array cut 20.9 to 20. It did not round, and it gave no warning. `astype(float)` makes a new array with a type that can hold decimals.

**Try this**

- Write `np.array([20.0, 21, 22])` in the first line. Now 20.9 survives.
- End with `np.array([1.9, -1.9]).astype(int)`. Which way does it cut?

```check
counts = np.zeros(3, dtype=int), and then counts[0] = 0.99. What is in counts?
- [ ] [0.99, 0, 0]
- [ ] [1, 0, 0]
- [x] [0, 0, 0]
- [ ] Nothing: the second line stops with an error
> The array holds whole numbers, so 0.99 is cut to 0. Without `dtype=int`, `np.zeros` would hold decimals and keep 0.99.
```

## Break it on purpose

```python run
# raises TypeError
np.zeros(3, 4)
```

`zeros` takes the shape as **one** argument, a tuple. The second argument is the dtype, and 4 is not a type. The message says exactly that, once you know what to look for. Fix it with a second pair of brackets: `np.zeros((3, 4))`.

## Common mistakes

- **Expecting `arange` to include the stop.** It does not. `linspace` does.
- **Filling an int array with decimals.** Start from `np.zeros(n)`, which holds decimals, or write `dtype=float`.
- **Using `astype(int)` to round.** It cuts towards zero. Use `np.round(x).astype(int)`.

# Objectives

- choose between `arange`, `linspace`, `zeros`, `full` and `eye`
- predict the dtype of a new array
- explain why a decimal lost its fraction, and fix it

# Exercise

A chart needs tick marks along an axis. Write `ticks(low, high, gaps)`. It returns an array with evenly spaced values from `low` to `high`, both included, with `gaps` equal gaps between them. Round each value to the nearest whole number and return an array of a whole-number type. None of the values lies exactly between two whole numbers.

```python starter
import numpy as np

def ticks(low, high, gaps):
    # Both ends count. How many points have this many gaps?
    return np.arange(low, high)
```

```python solution
import numpy as np

def ticks(low, high, gaps):
    return np.round(np.linspace(low, high, gaps + 1)).astype(int)
```

```python checks
ticks(0, 100, 4)  # => [0, 25, 50, 75, 100]
ticks(0, 10, 3)  # => [0, 3, 7, 10]
ticks(-8, 0, 3)  # => [-8, -5, -3, 0]
ticks(0, 9, 3).dtype.kind  # => "i"
```

# Hints

- You know how many values you want, so which of the two functions fits?
- 3 gaps need 4 points.
- `astype(int)` alone cuts 6.67 to 6. Round first.

# Learn more

- video | [Python NumPy For Your Grandma: Creating NumPy Arrays](https://www.youtube.com/watch?v=TKoRXk_Wzog) | GormAnalysis | More ways to create an array, in one short video.
- read | [Array creation](https://numpy.org/doc/stable/user/basics.creation.html) | NumPy | All the functions that fill an array, and why `arange` with decimal steps can surprise you.
- read | [Data types](https://numpy.org/doc/stable/user/basics.types.html) | NumPy | Every dtype, and what happens when a number is too large for one.
