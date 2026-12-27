---
title: Maths without loops
minutes: 12
keywords: vectorise vectorization ufunc universal function speed timing loop sqrt exp sin nan inf element-wise
---

A `for` loop over a million numbers takes Python a noticeable moment. Training a model needs such a pass thousands of times. NumPy does the same arithmetic in compiled code, and the program gets shorter as well. Writing whole-array steps instead of loops is called **vectorising**.

## Race them

```python run
import numpy as np
from time import perf_counter

x = np.linspace(0, 1, 200_000)
numbers = x.tolist()

start = perf_counter()
slow = [3 * v * v + 1 for v in numbers]
loop = perf_counter() - start

start = perf_counter()
fast = 3 * x * x + 1
array = perf_counter() - start

print(f"loop:  {loop * 1000:.1f} ms")
print(f"array: {array * 1000:.1f} ms")
print("same answer:", np.allclose(slow, fast))
```

The times change with your device and from run to run, but the array should win clearly. The loop asks Python about the type of `v` and the meaning of `*` for each value. The array asks once.

**Try this**

- Run it a few times. How much do the numbers move?
- Change `200_000` to `10`. With so few values, starting NumPy costs more than it saves, and the loop can win.

## Functions for whole arrays

NumPy has its own versions of the usual functions. They take an array and work on each value. They are called **universal functions**, or ufuncs.

```python run
x = np.linspace(-3, 3, 13)
np.abs(x), np.sin(x), np.exp(x), np.maximum(x, 0)
```

`np.exp` grows so fast that one end drowns out the rest. `np.maximum(x, 0)` replaces negative values by 0. Neural networks use it everywhere, under the name **ReLU**.

**Try this**

- Change `np.exp(x)` to `np.exp(-x * x)`. A bump appears around zero.
- Change it to `1 / (1 + np.exp(-x))`. This is the sigmoid: it squeezes any number to between 0 and 1.
- Change `13` to `24`. The curves get smoother, and `np.sin(x)` shows its wave from cold to warm.

> [!TIP]
> `max` compares the values **inside** one array: `np.max(x)` is one number. `maximum` compares **two** arrays position by position: `np.maximum(x, y)` has the shape of `x`.

## From loop to array

Here is how to rewrite a loop. This one measures how far each person is from the average height:

```python run
heights = np.array([160.0, 172.0, 181.0, 167.0, 170.0])

result = []
for h in heights:
    result.append((h - 170) / 10)

np.array(result), (heights - 170) / 10
```

Remove the `for`, and let the array stand where the single value stood. An `if` inside the loop becomes `np.where`. A running total becomes `sum`, which is part of the lesson on axes.

**Try this**

- Use the real average and spread: `(heights - heights.mean()) / heights.std()`. The result has mean 0 and standard deviation 1. Many models want their inputs like this.
- Rewrite in one line: `result.append(h * 2 if h > 170 else h)`.

```check
A loop does: `out.append(v ** 0.5 if v > 0 else 0)`. Which line does the same for an array x?
- [ ] `np.sqrt(x > 0)`
- [ ] `np.sqrt(np.max(x, 0))`
- [x] `np.sqrt(np.maximum(x, 0))`
- [ ] `np.sqrt(x[x > 0])`
> maximum replaces negative values by 0, and the root of 0 is 0. `np.max(x, 0)` gives one number, because the 0 is read as the axis. `x[x > 0]` drops values, so the result is shorter.
```

## When the answer is not a number

Python stops when you divide by zero. NumPy keeps going and marks the spot:

```python run
bad = np.array([1.0, 0.0, -1.0]) / 0
print(bad)
print(np.isnan(bad))
print("mean:", bad.mean())
```

`inf` is infinity. `nan` means "not a number", here for 0 / 0. On a normal computer NumPy also prints a `RuntimeWarning`. Python in the browser cannot detect this, so here you get no warning at all. One `nan` then spreads through every sum and average it touches. When a result is suddenly `nan`, look for the first place it appears with `np.isnan(x).any()`.

**Try this**

- Add `print(np.nan == np.nan)`. It is False: that is why `isnan` exists.
- Print `np.nanmean(np.array([1.0, np.nan, 3.0]))`. It skips the nan.

```check
x is [4.0, 0.0, 2.0]. What does `(1 / x).mean()` give?
- [ ] An error: division by zero
- [x] inf
- [ ] 0.25
- [ ] nan
> 1 / 0.0 gives inf and not an error. A sum with inf in it is inf, and so is its average. It takes 0 / 0, or inf - inf, to get nan.
```

## Break it on purpose

```python run
# raises ValueError
np.array([1, 2, 3]) + np.array([10, 20, 30, 40])
```

Position by position needs a partner for every value, and the last 40 has none. The message ends with the two shapes, `(3,) (4,)`. Read those first in every shape error. "Broadcast" is NumPy's word for making shapes fit, and it has its own lesson. Change one of the arrays so that the shapes match.

## When a loop is fine

Keep the loop when each step depends on the one before it, such as a simulation with rules, or when there are few values. Readable code beats a clever line that saves a microsecond.

## Common mistakes

- **`math.sqrt(x)` on an array.** The `math` module takes single numbers. Use `np.sqrt`.
- **Looping over an array with `for`.** That is slower than looping over a list. Either vectorise, or call `.tolist()` first.
- **`^` for powers.** In Python it means something else. Write `x ** 2`.

# Objectives

- rewrite a simple loop as array arithmetic
- measure how much faster it is
- trace a `nan` or `inf` to the step that made it

# Exercise

Temperatures arrive in Fahrenheit, and anything below absolute zero (-459.67 °F) is a sensor error. Write `to_celsius(f)`: return an array with `(f - 32) * 5 / 9` for valid values and `nan` for sensor errors. Do not use a loop. In the checks, `nan` equals `nan`.

```python starter
import numpy as np

def to_celsius(f):
    f = np.array(f)
    return f
```

```python solution
import numpy as np

def to_celsius(f):
    f = np.array(f)
    return np.where(f < -459.67, np.nan, (f - 32) * 5 / 9)
```

```python checks
to_celsius([32, 212, 50])  # => [0, 100, 10]
to_celsius([-40, -999, 14])  # => [-40, nan, -10]
to_celsius([[32, -500], [212, 32]])  # => [[0, nan], [100, 0]]
```

# Hints

- The formula works on the whole array as it is.
- An `if` for each value becomes `np.where(condition, a, b)`.
- `np.nan` is the value for "not a number".

# Learn more

- video | [Losing your Loops: Fast Numerical Computing with NumPy](https://www.youtube.com/watch?v=EEUXKG97YRw) | Jake VanderPlas | A conference talk on four ways to replace a loop.
- read | [Computation on NumPy Arrays: Universal Functions](https://jakevdp.github.io/PythonDataScienceHandbook/02.03-computation-on-arrays-ufuncs.html) | Jake VanderPlas | Why loops are slow, with timings and a tour of the functions.
