---
title: Broadcasting
minutes: 13
keywords: broadcast stretch shapes compatible newaxis operands could not be broadcast together centre columns
---

`a + 10` adds 10 to every value, although `a` may have a million values and 10 is only one. You have used this from the start. The rule behind it is called **broadcasting**. It is the most useful rule in NumPy, and the source of its sneakiest bug.

## A row joins every row

```python run
import numpy as np

a = np.zeros((3, 4))
row = np.array([1, 2, 3, 4])
column = np.array([[10], [20], [30]])
a + row, a + column
```

The row has shape `(4,)` and was used for each of the 3 rows. The column has shape `(3, 1)` and was used for each of the 4 columns. NumPy acts as if it had copied them, without spending the memory.

**Try this**

- End with `row + column`. There is no big array on either side, and yet you get a `(3, 4)` table. Both stretch.
- Change `+` to `*`. You have made a multiplication table.

## The rule

1. Write the two shapes under each other, **lined up on the right**.
2. Compare each pair of sizes. They fit if they are **equal**, or if **one of them is 1**. A missing size counts as 1.
3. The size 1 stretches to the other size.

```text
a          3  4        a          3  4        a          3  4
row           4        column     3  1        wrong         3
result     3  4        result     3  4        error: 4 meets 3
```

Change the shapes and watch what stretches:

```widget
broadcasting
```

```check
Which of these can be added to an array with shape (5, 3)?
- [ ] An array with shape (5,)
- [x] An array with shape (3,)
- [ ] An array with shape (3, 1)
- [ ] An array with shape (2, 3)
> Line up on the right: 3 meets 3, and the missing size counts as 1. (5,) puts 5 under 3. (3, 1) puts 3 under 5. (2, 3) puts 2 under 5.
```

## Centre each column

Heights and weights live on different scales. Subtract each column's own average:

```python run
people = np.array([
    [160, 55],
    [172, 70],
    [181, 82],
    [167, 61],
])
average = people.mean(axis=0)
print(people.shape, average.shape, average)
people - average
```

`(4, 2)` and `(2,)` line up on the right, so this works without any reshaping. Blue is below average, orange is above.

**Try this**

- Add 5 to the weights only: `people + np.array([0, 5])`.
- Convert to metres and kilograms in one step: divide by `np.array([100, 1])`.

## Draw with two axes

A column of heights and a row of widths give a value for every point of a grid. This is how you make surfaces and pictures without a loop.

```python run
x = np.linspace(-6, 6, 80)
y = x.reshape(-1, 1)
distance = np.sqrt(x**2 + y**2)
np.sin(2 * distance)
```

`x` has shape `(80,)` and `y` has shape `(80, 1)`. Together they fill 80 x 80 = 6,400 points, one pixel each.

**Try this**

- End with `x * y`, then with `np.sin(x) + np.cos(y)`.
- End with `distance < 4`. It is a disc: a mask in the shape of a circle.
- Fade the ripples out: `np.sin(2 * distance) * np.exp(-distance / 3)`.

## The bug that does not complain

Four true values and four predictions. The average error should be small:

```python run
truth = np.array([1.0, 2.0, 3.0, 4.0])
predicted = np.array([[1.1], [2.1], [2.9], [4.0]])
error = truth - predicted
print(error.shape, "average size:", round(np.abs(error).mean(), 2))
error
```

The predictions were almost perfect, and the average error is over 1. Look at the shape: `(4,)` minus `(4, 1)` gave `(4, 4)`. **Every** truth was compared with **every** prediction. Only the diagonal is what you wanted. Many models return a column, so this happens in real training code.

**Try this**

- Flatten the predictions: `predicted.reshape(-1)`. The average error drops to 0.08.
- Add `assert truth.shape == predicted.shape` before the subtraction. This one line catches the bug.

```check
a has shape (100,) and b has shape (100, 1). How many values does `a * b` have?
- [ ] 100
- [ ] 200
- [x] 10,000
- [ ] None: the shapes do not fit
> On the right 100 meets 1, and then a missing size meets 100. Both arrays stretch, to (100, 100).
```

## Break it on purpose

```python run
# raises ValueError
a + np.array([10, 20, 30])
```

You wanted one number for each of the 3 rows. On the right, 4 meets 3, and neither is 1. The values must stand in a column: write `np.array([10, 20, 30]).reshape(-1, 1)`, or `np.array([10, 20, 30])[:, np.newaxis]`.

## Common mistakes

- **Lining up from the left.** The comparison starts at the last axis.
- **Thinking that 2 stretches to 4.** Only size 1 stretches.
- **Trusting that no error means no problem.** Check the shape of the result.

# Objectives

- predict the shape of a combination of two arrays, or say why it fails
- turn a row into a column so that each row gets its own value
- spot an accidental (n, n) result

# Exercise

Two lists hold points on a map: `a` with n points and `b` with m points, each point as `[x, y]`. Write `distances(a, b)`. It returns an array with shape `(n, m)`, where row i, column j is the straight-line distance from `a[i]` to `b[j]`. Do not use a loop.

```python starter
import numpy as np

def distances(a, b):
    a, b = np.array(a), np.array(b)
    # (n, 2) and (m, 2) must become (n, m, 2) somewhere on the way
    return a
```

```python solution
import numpy as np

def distances(a, b):
    a, b = np.array(a), np.array(b)
    gaps = a[:, np.newaxis, :] - b[np.newaxis, :, :]
    return np.sqrt((gaps ** 2).sum(axis=-1))
```

```python checks
distances([[0, 0]], [[3, 4], [0, 1]])  # => [[5, 1]]
distances([[0, 0], [3, 0]], [[3, 4], [0, 0]])  # => [[5, 0], [4, 3]]
distances([[1, 1], [2, 2], [3, 3]], [[1, 1]]).shape  # => (3, 1)
```

# Hints

- Give `a` the shape (n, 1, 2). What happens when you subtract an array with shape (m, 2)?
- The differences have shape (n, m, 2). The last axis holds the x gap and the y gap.
- Square, sum over the last axis, take the root.

# Learn more

- video | [Python NumPy For Your Grandma: Broadcasting](https://www.youtube.com/watch?v=K96OoAWbhBE) | GormAnalysis | The rule on several examples, with a list of topics to jump to.
- read | [Broadcasting](https://numpy.org/doc/stable/user/basics.broadcasting.html) | NumPy | The official rule, with drawings and examples on 3 axes.
- read | [Computation on Arrays: Broadcasting](https://jakevdp.github.io/PythonDataScienceHandbook/02.05-computation-on-arrays-broadcasting.html) | Jake VanderPlas | Works through the rule step by step, with a case that fails.
