---
title: Joining and sorting
minutes: 12
keywords: concatenate stack vstack hstack split sort argsort unique counts top k ranking append
---

Your search returns five scores and five titles in two separate arrays. Sort the scores, and the titles are left in the old order. This lesson shows how to sort one array **by** another, and first, how to put arrays together.

## End to end: concatenate

`np.concatenate` joins arrays along an axis that they already have.

```python run
import numpy as np

a = np.zeros((2, 3))
b = np.ones((2, 3))
np.concatenate([a, b]), np.concatenate([a, b], axis=1)
```

Without `axis` it joins along axis 0, so the rows of `b` go below. With `axis=1` they go to the right. The arrays go in one list.

**Try this**

- Put three arrays in the list: `[a, b, a]`.
- Give `b` the shape `(1, 3)`. One of the two calls still works. Which one, and why?

## On top of each other: stack

`np.stack` makes a **new** axis. All the arrays must have the same shape.

```python run
monday = np.array([4, 9, 6])
tuesday = np.array([8, 2, 7])
print(np.concatenate([monday, tuesday]).shape)
np.stack([monday, tuesday]), np.stack([monday, tuesday], axis=1)
```

Two rows of 3 give a table of `(2, 3)`, or `(3, 2)` when the new axis comes second. This is how single samples become a batch: stack 32 images of shape `(64, 64, 3)`, and you get `(32, 64, 64, 3)`.

```check
You have ten arrays, each with shape (4, 5). What are the shapes of `np.concatenate(arrays)` and `np.stack(arrays)`?
- [ ] (10, 4, 5) and (40, 5)
- [x] (40, 5) and (10, 4, 5)
- [ ] (4, 50) and (10, 4, 5)
- [ ] (40, 5) and (4, 5, 10)
> concatenate makes axis 0 longer: 10 x 4 = 40 rows. stack adds a new axis in front, with one entry for each array.
```

## Take apart: split

```python run
data = np.arange(20).reshape(10, 2)
train, test = np.split(data, [8])
print(train.shape, test.shape)
train, test
```

The list `[8]` says where to cut: before row 8. `[6, 8]` would give three parts.

**Try this**

- Make three parts: `train, check, test = np.split(data, [6, 8])`.
- Write the same with slices: `data[:8], data[8:]`. For one cut, slices are often clearer.

## Sort one array by another: argsort

`np.sort` gives the values in order. `np.argsort` gives the **positions** that would put them in order, and those positions work on any array of the same length.

```python run
titles = np.array(["cats", "tax law", "dogs", "opera", "wolves"])
scores = np.array([0.7, 0.1, 0.9, 0.2, 0.6])

order = np.argsort(-scores)
print(order)
print(titles[order])
scores, scores[order], order
```

`argsort` sorts from low to high. The minus sign turns that into high to low. The first entry of `order` is 2: the best score sits at position 2.

**Try this**

- Take the best three: `titles[order[:3]]`. That is the core of a search engine.
- Remove the minus sign, and get the same three with `order[-3:]`. In which order do they come out?

```check
x = np.array([30, 10, 20]). What is `np.argsort(x)`?
- [ ] [10, 20, 30]
- [ ] [2, 0, 1]
- [x] [1, 2, 0]
- [ ] [0, 1, 2]
> The smallest value, 10, is at position 1, then 20 at position 2, then 30 at position 0. [2, 0, 1] is the rank of each value, which is a different question.
```

## Which values, and how many? unique

```python run
votes = np.array([2, 0, 1, 2, 2, 0, 2, 1])
values, counts = np.unique(votes, return_counts=True)
print("winner:", values[counts.argmax()])
values, counts
```

`np.unique` returns each different value once, sorted. With `return_counts=True` you also learn how often each one appears. Use it on the labels of a data set before you train: if one class has 95% of the rows, you want to know that first.

**Try this**

- Add two votes for 1. Two values now tie, and `argmax` takes the first of them.
- Turn counts into shares: `counts / counts.sum()`.

## Break it on purpose

```python run
# raises ValueError
np.concatenate([np.zeros((2, 3)), np.zeros((2, 4))])
```

Below a row of 3 there is no room for a row of 4. All sizes must match, **except** along the axis where you join. The message names the axis and the two sizes. Add `axis=1`, and it works: the result has shape `(2, 7)`.

## Common mistakes

- **Growing an array in a loop** with `np.append` or `np.concatenate`. Each step copies everything so far. Collect the parts in a list, and join once at the end.
- **Sorting two arrays separately.** Their rows no longer belong together. Use one `argsort` for both.
- **Expecting `np.sort(x)` to change `x`.** It returns a new array. `x.sort()` changes `x` and returns `None`.

# Objectives

- choose between `concatenate` and `stack`, and predict the shape
- sort several arrays by the values of one of them
- count how often each value appears

# Exercise

Write `top_k(names, scores, k)`. It returns a list with the names of the `k` highest scores, best first. When two scores are equal, the one that comes first in the input goes first. `k` may be larger than the number of names: then return all of them.

```python starter
import numpy as np

def top_k(names, scores, k):
    names, scores = np.array(names), np.array(scores)
    return names[:k]
```

```python solution
import numpy as np

def top_k(names, scores, k):
    names, scores = np.array(names), np.array(scores)
    order = np.argsort(-scores, kind="stable")
    return names[order[:k]].tolist()
```

```python checks
top_k(["a", "b", "c", "d"], [0.2, 0.9, 0.4, 0.8], 2)  # => ["b", "d"]
top_k(["a", "b", "c"], [5, 7, 5], 3)  # => ["b", "a", "c"]
top_k(["a", "b"], [1, 2], 10)  # => ["b", "a"]
```

# Hints

- `argsort` gives positions, and `names` accepts positions.
- `kind="stable"` keeps the input order for equal values. Negate the scores: reversing the result would reverse the ties too.
- A slice that runs past the end is no problem.

# Learn more

- video | [Python NumPy For Your Grandma: Sorting](https://www.youtube.com/watch?v=SjM6AjOn5QU) | GormAnalysis | sort and argsort, also along an axis.
- video | [Python NumPy For Your Grandma: concatenate()](https://www.youtube.com/watch?v=Ge2LMHY95fA) | GormAnalysis | Joining along each axis.
- read | [Array manipulation routines](https://numpy.org/doc/stable/reference/routines.array-manipulation.html) | NumPy | The full list of ways to join, split and rearrange. Skim it once, so you know what exists.
