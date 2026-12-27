---
title: Vectors and matrices
minutes: 10
keywords: linear algebra dot product matrix multiplication cosine similarity unit vector
---

How does a program know that "puppy" is closer in meaning to "dog" than to "invoice"? Models answer by turning words into lists of numbers and comparing the lists. That comparison, and almost everything else a model computes, comes down to two operations: the dot product and matrix multiplication.

A **vector** is a list of numbers, such as `[3, 4]`. You can picture it as an arrow with a length and a direction. A **matrix** is a table of numbers. Models store what they have learned in matrices and pass vectors through them.

## The dot product

Multiply two vectors position by position and add the results:

`[1, 2] · [10, 1] = 1 x 10 + 2 x 1 = 12`

The sign tells you how the directions relate: positive when they roughly agree, 0 when they are at a right angle, negative when they point away from each other.

The size also depends on the **length** of the vectors. The length of `[3, 4]` is `sqrt(9 + 16) = 5`. To compare directions only, divide each vector by its length first. That gives a **unit vector**, with length 1. The dot product of two unit vectors is their **cosine similarity**, from -1 to 1.

```check
a = [1, 0], b = [0.9, 0.1] and c = [10, 10]. Which one is more similar to a?
- [ ] c by dot product and by cosine similarity
- [x] c by dot product, but b by cosine similarity
- [ ] b by dot product, but c by cosine similarity
- [ ] b by dot product and by cosine similarity
> The dot products are 0.9 for b and 10 for c, because c is long. The cosines are about 0.99 for b and 0.71 for c, because b points almost the same way as a.
```

Now the words from the start. The numbers are made up: how much each word has to do with animals, with being young and with offices.

```python run
import numpy as np

puppy = np.array([9, 8, 0])
dog = np.array([9, 2, 1])
invoice = np.array([0, 1, 9])

def cosine(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

print("dot products", puppy @ dog, puppy @ invoice)
print("cosines", cosine(puppy, dog).round(2), cosine(puppy, invoice).round(2))
puppy, dog, invoice
```

The first number in each line compares `puppy` with `dog`, the second one compares it with `invoice`. In NumPy, `@` between two vectors is the dot product, and `np.linalg.norm` is the length.

**Try it:** make the dog vector 10 times longer: `dog = 10 * np.array([9, 2, 1])`. The dot product becomes 10 times larger and the cosine does not move. Then change the numbers of `invoice` until it is closer to `puppy` than `dog` is.

## Matrix times vector

Multiplying a matrix by a vector takes the dot product of **each row** with the vector. So a matrix turns one vector into another, often of a different length.

```python run
W = np.array([[1, 2],
              [3, 4],
              [5, 6]])
x = np.array([10, 1])

W, x, W @ x
```

The first result, 12, is the dot product from above.

**Try it:** set `x` to `[1, 0]`, then to `[0, 1]`. Each one picks out a column of `W`. Every other `x` gives a mix of the two columns.

In a neural network, the numbers in `W` are the **weights**: training changes them until the results are useful.

## The shape rule

`(a, b) @ (b, c)` gives `(a, c)`. The inner sizes must match, and they disappear. If you remember one rule from linear algebra, take this one.

Each number in the result is one dot product: a row of the first matrix with a column of the second.

Watch it cell by cell, then change a shape until it no longer fits.

```widget
matrix-multiply
```

## Worked example

A layer turns 2 numbers into 3, and you have a batch of 100 inputs:

- The inputs have shape `(100, 2)` and the weights `(2, 3)`.
- `inputs @ weights` has shape `(100, 3)`: one row of 3 results for each input.
- That is 100 x 3 dot products of length 2, so 600 multiplications.

The same with a batch of 4, so that you can see every number:

```python run
inputs = np.array([[1, 0], [0, 1], [1, 1], [2, -1]])
weights = np.array([[1, 2, 3],
                    [10, 20, 30]])

inputs, weights, inputs @ weights
```

Point at a cell of the result and check it by hand: its row in `inputs` times its column in `weights`.

**Try it:** write `weights @ inputs`. The error says which sizes do not match: 3 and 4.

Here the inputs are rows, so they come first. In `W @ x` above, the input came second. Both styles are used, and the shape rule tells you which one you are looking at.

```check
inputs has shape (100, 768) and you want 10 scores for each input. Which weights and order work?
- [x] inputs @ weights, with weights of shape (768, 10)
- [ ] weights @ inputs, with weights of shape (768, 10)
- [ ] inputs @ weights, with weights of shape (10, 768)
- [ ] inputs * weights, with weights of shape (100, 10)
> (100, 768) @ (768, 10) gives (100, 10). In the other @ options the inner sizes do not match, and * does not combine rows with columns.
```

## Common mistakes

- **Using `*` for `@`.** In NumPy, `*` multiplies position by position, and broadcasting can hide the error.
- **Changing the order.** `A @ B` and `B @ A` are usually different, and often only one of them is allowed.
- **Comparing raw dot products when lengths vary.** A long vector can win by its length alone. Use unit vectors when only the direction should count.

# Objectives

- compute a dot product and a matrix-vector product by hand
- predict the shape of `A @ B`, or say that it is not allowed
- decide when to compare vectors by cosine similarity

# Exercise

Write `matmul(a, b)` for two matrices given as lists of rows. It returns the product `a @ b` as a list of rows. Return `None` if the inner sizes do not match. Both matrices have at least one row and one column.

```python starter
def matmul(a, b):
    # Each result is a row of a, times a column of b
    ...
```

```python solution
from math import sumprod


def matmul(a, b):
    if len(a[0]) != len(b):
        return None
    columns = list(zip(*b))
    return [[sumprod(row, column) for column in columns] for row in a]
```

```python checks
matmul([[1, 2], [3, 4], [5, 6]], [[10], [1]])  # => [[12], [34], [56]]
matmul([[1, 2], [3, 4], [5, 6]], [[1, 0, 2], [0, 1, 3]])  # => [[1, 2, 8], [3, 4, 18], [5, 6, 28]]
matmul([[1, 2, 3]], [[4], [5], [6]])  # => [[32]]
matmul([[1, 2]], [[1, 2]])  # => None
```

# Hints

- Check the sizes first: the length of a row in `a` must equal the number of rows in `b`. Without this check, `zip` cuts the longer list short and you get a wrong answer without an error.
- The result has one row for each row of `a`, and one column for each column of `b`. `zip(*b)` gives you the columns of `b`.
- `zip(*b)` can be read only once, and you need the columns again for every row of `a`. Turn it into a list first. The dot product is `sum(x * y for x, y in zip(row, column))`, or `math.sumprod(row, column)`.

# Learn more

- video | [Linear transformations and matrices](https://www.youtube.com/watch?v=kYB8IZa5AuE) | 3Blue1Brown | What a matrix does to space, as an animation.
- read | [A Programmer's Intuition for Matrix Multiplication](https://betterexplained.com/articles/matrix-multiplication/) | BetterExplained | Three ways to think about it.
- read | [Mathematics for Machine Learning](https://mml-book.github.io/) | Deisenroth, Faisal and Ong | A free textbook, if you want the full theory.
