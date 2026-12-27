---
title: Random numbers and simulation
minutes: 12
keywords: default_rng random generator seed integers normal choice shuffle permutation monte carlo simulation probability dice pi
---

Two dice: how likely is a total of 10 or more? You could work it out. You could also throw the dice 100,000 times, which takes NumPy a few milliseconds. The same trick answers questions that nobody can work out on paper.

## A generator with a seed

Random numbers come from a **generator**. You make one, and then ask it for arrays.

```python run
import numpy as np

rng = np.random.default_rng(seed=7)
rng.random((3, 4)), rng.integers(1, 7, size=8), rng.normal(size=8)
```

- `rng.random(shape)`: decimals from 0 up to 1, all equally likely.
- `rng.integers(low, high, size)`: whole numbers. `high` is left out, so `(1, 7)` is a die.
- `rng.normal(size=…)`: the bell curve around 0. Most values lie between -2 and 2.

**Try this**

- Run it twice. The numbers are the same: the **seed** fixes the starting point, so others can repeat your experiment.
- Change the seed. Then remove it, with `default_rng()`, and run it a few times.

```check
You call `rng.random(3)` twice in a row on the same generator, made with seed 7. What do you get?
- [ ] The same three numbers twice, because the seed is fixed
- [x] Two different sets, and the same two sets each time you run the program
- [ ] Two different sets, which change each time you run the program
- [ ] An error, because a seed may be used only once
> The seed sets where the generator starts, and each call moves it forward. Making the generator again with seed 7 goes back to the start.
```

## Throw the dice

```python run
throws = rng.integers(1, 7, size=(100_000, 2))
total = throws.sum(axis=1)
print("first throws:", throws[:4].tolist())
print("10 or more:  ", (total >= 10).mean())
np.unique(total, return_counts=True)[1]
```

Each row is one throw of two dice. Summing along axis 1 gives the totals. The mean of a mask is the share of Trues, and here that share is an estimated probability. The exact answer is 6 out of 36, about 0.167.

The drawing counts how often each total from 2 to 12 came up. The strongest colour is in the middle: 7 is the most likely total.

**Try this**

- Use 100 throws instead of 100,000, and run it several times. How far from 0.167 do you get?
- Three dice: `size=(100_000, 3)`. How likely is a total of 10 or more now?
- Ask something else: `(throws[:, 0] == throws[:, 1]).mean()` is the chance of a double.

## Pi, from random dots

Drop dots on a square from -1 to 1. A circle with radius 1 covers pi / 4 of it, so the share of dots inside tells you pi.

```python run
n = 20_000
x, y = rng.uniform(-1, 1, size=(2, n))
inside = x**2 + y**2 < 1
print("pi is about", 4 * inside.mean())

picture = np.zeros((60, 60))
rows, columns = ((y + 1) * 30).astype(int), ((x + 1) * 30).astype(int)
picture[rows, columns] = np.where(inside, 1, -1)
picture
```

The last lines turn each dot into a row and a column, and colour that pixel.

**Try this**

- Set `n` to 500, then to 200,000. Watch the picture fill up and the estimate settle.
- Change the test to `np.abs(x) + np.abs(y) < 1`. Which shape appears, and which share of the square does it cover?

> [!NOTE]
> Accuracy grows slowly. For an error that is 10 times smaller, you need 100 times as many dots. That is why simulation is the tool for questions without a formula.

## Shuffle two arrays together

Before training you shuffle the data. Inputs and labels must move together, so shuffle the **positions**:

```python run
inputs = np.arange(12).reshape(6, 2)
labels = np.arange(6)
order = rng.permutation(6)
inputs[order], labels[order]
```

Row by row, the first input column is still twice the label. Two separate shuffles would have destroyed the data without an error.

`rng.choice(6, size=3, replace=False)` picks 3 different positions, for a random sample.

```check
Your simulation says 0.52 with 100 trials. A colleague runs the same code with another seed and gets 0.44. What is the best explanation?
- [ ] One of the two seeds is a bad one
- [ ] The code must contain a bug
- [x] 100 trials is too few to pin the number down
- [ ] The random numbers are not random enough
> With 100 trials, a share near 0.5 typically varies by about 0.05 from run to run. Use more trials, and both answers move closer together. Never pick the seed that gives the answer you like.
```

## Break it on purpose

```python run
# raises ValueError
rng.choice(5, size=8, replace=False)
```

You cannot draw 8 different cards from a pack of 5. With `replace=True`, the default, each card goes back after it is drawn, so repeats are possible.

## Common mistakes

- **`np.random.rand` and `np.random.seed`.** You will see them in older code. They share one hidden generator across the whole program. Use `default_rng` in new code.
- **Making a new generator with the same seed inside a loop.** Every round then gets identical "random" numbers. Make it once, outside.
- **Using these numbers for passwords.** They can be predicted. Python's `secrets` module is made for that.

# Objectives

- make random arrays that another person can reproduce
- estimate a probability by simulation, without a loop
- shuffle inputs and labels together

# Exercise

A shop gives each customer one of `kinds` different stickers, all equally likely. Write `chance_complete(kinds, customers, trials, rng)`. Simulate `trials` groups of `customers` stickers and return the share of groups that contain **every** kind. `rng` is a NumPy generator.

```python starter
import numpy as np

def chance_complete(kinds, customers, trials, rng):
    stickers = rng.integers(0, kinds, size=(trials, customers))
    return 0.0

def near(value, target):
    # Used by the checks. Leave it as it is.
    return bool(abs(value - target) < 0.03)
```

```python solution
import numpy as np

def chance_complete(kinds, customers, trials, rng):
    stickers = rng.integers(0, kinds, size=(trials, customers))
    found = stickers[:, :, np.newaxis] == np.arange(kinds)
    return found.any(axis=1).all(axis=1).mean()

def near(value, target):
    # Used by the checks. Leave it as it is.
    return bool(abs(value - target) < 0.03)
```

```python checks
chance_complete(1, 3, 100, np.random.default_rng(0))  # => 1.0
chance_complete(3, 2, 100, np.random.default_rng(0))  # => 0.0
near(chance_complete(2, 2, 20_000, np.random.default_rng(1)), 0.5)  # => True
near(chance_complete(3, 5, 20_000, np.random.default_rng(2)), 0.617)  # => True
```

# Hints

- For one kind, `(stickers == 0).any(axis=1)` says which groups contain it.
- A loop over the kinds is fine, because there are few. Combine the masks with `&`.
- Without a loop: compare with `np.arange(kinds)` on a new last axis, then use `any` and `all`.

# Learn more

- video | [Monte Carlo Simulation](https://www.youtube.com/watch?v=OgO1gpXSUzU) | MIT OpenCourseWare | Why simulation works, and how far to trust it.
- read | [Random Generator](https://numpy.org/doc/stable/reference/random/generator.html) | NumPy | Everything a generator can do, from shuffling to dozens of distributions.
