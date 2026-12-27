---
title: Matrix maths with @
minutes: 13
keywords: matrix multiplication matmul dot product linalg solve norm inverse cosine similarity layer forward pass
---

A neural network layer takes the inputs of a hundred customers and gives each one three scores. That is one line: `inputs @ weights`. The `@` sign does **matrix multiplication**, and most of the time a model spends computing goes into it.

## A dot product: multiply and add

```python run
import numpy as np

quantity = np.array([2, 1, 3])
price = np.array([4, 10, 5])
print("with *:", quantity * price)
print("with @:", quantity @ price)
```

`*` gives three amounts: 8, 10 and 15. `@` also adds them up: 33, the bill. This is the **dot product**.

**Try this**

- Set a quantity to 0. That price no longer matters.
- Compare with `(quantity * price).sum()`.

## A table of dot products

With two tables, `@` takes the dot product of each **row** on the left with each **column** on the right.

```python run
orders = np.array([      # rows: 2 customers
    [2, 1, 3],
    [0, 4, 1],
])
prices = np.array([      # columns: 2 shops
    [4, 5],
    [10, 8],
    [5, 6],
])
print(orders.shape, "@", prices.shape, "=", (orders @ prices).shape)
orders, prices, orders @ prices
```

Row 0, column 0 is the bill of customer 0 in shop 0: 33, as before. The shape rule is `(a, b) @ (b, c)` gives `(a, c)`. The inner sizes must match, and they disappear.

**Try this**

- Check one number by hand: customer 1 in shop 1 pays 0 x 5 + 4 x 8 + 1 x 6.
- Add a third customer. Which shapes change?
- Find the cheaper shop for each customer with `(orders @ prices).argmin(axis=1)`.

```check
X has shape (100, 20) and W has shape (20, 3). Which expression works, and what is its shape?
- [ ] `W @ X`, with shape (20, 20)
- [x] `X @ W`, with shape (100, 3)
- [ ] `X * W`, with shape (100, 3)
- [ ] `X @ W`, with shape (20, 3)
> The inner sizes, 20 and 20, match and disappear. `W @ X` puts 3 next to 100. `X * W` works position by position and needs shapes that broadcast.
```

## A tiny neural network

A layer is a matrix multiplication, plus a **bias**, followed by a simple function such as ReLU. Here are two layers, for four inputs at once:

```python run
rng = np.random.default_rng(3)
x = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])   # 4 inputs, 2 numbers each
W1, b1 = rng.normal(size=(2, 5)), np.zeros(5)
W2, b2 = rng.normal(size=(5, 3)), np.zeros(3)

hidden = np.maximum(x @ W1 + b1, 0)
scores = hidden @ W2 + b2
print(x.shape, hidden.shape, scores.shape)
W1, hidden, scores
```

Follow the shapes: `(4, 2) @ (2, 5)` gives `(4, 5)`, and `(4, 5) @ (5, 3)` gives `(4, 3)`. That is 3 scores for each of 4 inputs. The bias `(5,)` is added to every row by broadcasting. The weights are random here. Training is the search for better ones.

**Try this**

- Give the hidden layer 8 numbers instead of 5. How many places in the code must change?
- Look at the first row of `hidden`. The input is `[0, 0]`, so nothing gets through. Set `b1` to `np.ones(5)` and look again.
- End with `scores.argmax(axis=1)` to see which class each input would get.

## Length and direction: norm

`np.linalg.norm` is the length of a vector. Divide a vector by its length, and only its direction is left.

```python run
dog, puppy, invoice = np.array([4.0, 1.0]), np.array([8.0, 3.0]), np.array([-1.0, 5.0])

def cosine(a, b):
    return (a @ b) / (np.linalg.norm(a) * np.linalg.norm(b))

print("length of [3, 4]: ", np.linalg.norm(np.array([3, 4])))
print("dog and puppy:    ", round(cosine(dog, puppy), 2))
print("dog and invoice:  ", round(cosine(dog, invoice), 2))
```

The **cosine similarity** is 1 for the same direction, 0 for a right angle and -1 for opposite directions. Search by meaning ranks texts with it. The numbers here are made up. Real models use hundreds of values for each word.

**Try this**

- Multiply `puppy` by 10. The similarity does not change.
- For a table, `np.linalg.norm(x, axis=1, keepdims=True)` gives one length per row.

## Work backwards: solve

Two coffees and one cake cost 11. One coffee and three cakes cost 18. What does each cost? Each row holds one receipt:

```python run
items = np.array([[2, 1], [1, 3]])
paid = np.array([11, 18])
cost = np.linalg.solve(items, paid)
print("coffee, cake:", cost)
print("check:", items @ cost)
```

`solve(A, b)` finds the `x` for which `A @ x` equals `b`. You could compute the inverse with `np.linalg.inv(A) @ b`, but `solve` is faster and more accurate.

**Try this**

- Change the second receipt to `[4, 2]`, which is just the first one twice. The error is `LinAlgError: Singular matrix`: the second receipt tells you nothing new, so there is no single answer.

```check
A @ x = b, with A of shape (3, 3) and b of shape (3,). Which line finds x?
- [ ] `b / A`
- [ ] `A @ b`
- [x] `np.linalg.solve(A, b)`
- [ ] `np.linalg.norm(A - b)`
> `b / A` divides position by position, with broadcasting, and gives a (3, 3) table without any error. `A @ b` goes forwards again.
```

## Break it on purpose

```python run
# raises ValueError
prices @ orders.T @ orders.T
```

Read the message from the back: `size 3 is different from 2`. The first product is `(3, 2) @ (3, 2)`, and the inner sizes are 2 and 3. Do not add `.T` at random until the error goes away. Write the shapes down first, and decide which axis should disappear.

## Common mistakes

- **`*` for `@`.** When the shapes happen to broadcast, `*` runs and gives a wrong answer.
- **Swapping the order.** `A @ B` is not `B @ A`, even when both work.
- **Transposing to silence an error.** For square matrices there is no error at all, so check one value by hand.

# Objectives

- predict the shape of a matrix product, or say why it fails
- write the forward pass of a small network
- compute a length and a cosine similarity
- solve a small system of equations

# Exercise

Write `nearest(queries, documents)`. Both are 2-D arrays with one vector per row and the same number of columns, and no row is all zeros. Return, for each query, the position of the document with the highest cosine similarity. Do not use a loop.

```python starter
import numpy as np

def nearest(queries, documents):
    q, d = np.array(queries, dtype=float), np.array(documents, dtype=float)
    return (q @ d.T).argmax(axis=0)
```

```python solution
import numpy as np

def nearest(queries, documents):
    q, d = np.array(queries, dtype=float), np.array(documents, dtype=float)
    q /= np.linalg.norm(q, axis=1, keepdims=True)
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    return (q @ d.T).argmax(axis=1)
```

```python checks
nearest([[1, 0]], [[0, 1], [2, 0]])  # => [1]
nearest([[1, 0], [0, 1], [1, 1]], [[1, 0.1], [9, 9], [0, 3]])  # => [0, 2, 1]
nearest([[3, 1]], [[10, 10], [0.3, 0.1]])  # => [1]
```

# Hints

- `q @ d.T` has shape (queries, documents). Which axis should disappear?
- A long document vector wins by its length alone. Give every row length 1 first.
- `np.linalg.norm(q, axis=1, keepdims=True)` has shape (n, 1), so you can divide `q` by it.

# Learn more

- video | [Matrix multiplication as composition](https://www.youtube.com/watch?v=XkY2DOUCWMU) | 3Blue1Brown | What the product of two matrices means, in moving pictures.
- read | [Linear algebra](https://numpy.org/doc/stable/reference/routines.linalg.html) | NumPy | What `np.linalg` offers, and how `@` treats arrays with more than two axes.
