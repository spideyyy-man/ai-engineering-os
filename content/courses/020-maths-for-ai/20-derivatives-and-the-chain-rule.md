---
title: Derivatives and the chain rule
minutes: 11
keywords: calculus derivative slope partial derivative gradient
---

A model has millions of weights and gives a wrong answer. Which weights should change, and in which direction? Trying each one would take forever. Derivatives give the answer for all of them at once.

## What a derivative tells you

A **derivative** says how fast the output changes when you nudge the input. If the derivative is 6, a nudge of 0.01 raises the output by about 0.06. If it is -6, the same nudge lowers it by about 0.06.

You need only a few rules:

| Function of `x` | Derivative | Example |
|---|---|---|
| `x ** n` | `n * x ** (n - 1)` | `x ** 2` gives `2 * x` |
| `5 * x` | `5` | a constant factor stays |
| a plain number | `0` | it does not change with `x` |
| `f + g` | derivative of `f` + derivative of `g` | `x ** 2 + 5 * x` gives `2 * x + 5` |
| `log(x)` | `1 / x` | the natural logarithm, used in many losses |

## The chain rule

When one function sits inside another, multiply their derivatives.

Think of gears. If the second gear turns 3 times for each turn of the first, and the third turns 2 times for each turn of the second, then the third turns 6 times for each turn of the first. Rates along a chain multiply.

Take `loss = (2 * w + 1) ** 2` at `w = 1`:

1. The inner part is `2 * 1 + 1 = 3`.
2. The outer function is a square. Its derivative is `2 * 3 = 6`.
3. The derivative of the inner part is `2`.
4. The chain rule gives `6 * 2 = 12`.

## Check it with a nudge

You can test any derivative without calculus. Nudge the input both ways and measure the slope:

```python
def loss(w):
    return (2 * w + 1) ** 2

h = 0.001
print((loss(1 + h) - loss(1 - h)) / (2 * h))   # about 12
```

This is too slow for training, because every weight needs its own runs. It is a very good test for a derivative you worked out yourself.

```check
For a weight w = 2, the derivative of the loss is -4. You want a lower loss. What should you do with w?
- [ ] Lower it a little, because the derivative is negative
- [x] Raise it a little, because the loss falls as w goes up
- [ ] Set it to -4, where the loss is lowest
- [ ] Leave it, because a negative loss is already good
> A derivative of -4 means that a small rise in w lowers the loss by about 4 times that rise. The derivative is a slope at one point. It is not the loss, and it does not say where the minimum is.
```

## Many inputs: the gradient

With several inputs, take one derivative at a time and hold the other inputs still. These are **partial derivatives**. The **gradient** is the vector that collects them, one per input.

For `a ** 2 + 3 * b` at `a = 2`, `b = 5`, the gradient is `[4, 3]`. The derivative for `a` ignores `b`, and the other way round.

The gradient points in the direction of steepest increase. Training wants a lower loss, so it steps the other way.

```check
What is the derivative of (w * w - 5) ** 2 at w = 3?
- [ ] 6, the derivative of the inner part
- [ ] 8, twice the inner value
- [ ] 14, both parts added
- [x] 48, both parts multiplied
> The inner value is 9 - 5 = 4, so the outer derivative is 2 x 4 = 8. The inner derivative is 2 x 3 = 6. The chain rule multiplies: 8 x 6 = 48.
```

## Common mistakes

- **Forgetting the inner derivative.** This is the usual slip with the chain rule. If your result is off by a constant factor, look here first.
- **Using the wrong value in the outer derivative.** The square above needs `2 * 3`, with the inner value 3, not `2 * w`.
- **Reading a derivative of 0 as "the minimum".** It can also be a maximum or a flat stretch.

# Objectives

- compute the derivative of a nested expression with the chain rule
- check a derivative with a small nudge in code
- say from its derivative whether a weight should go up or down

# Exercise

A polynomial is given by its coefficients: `[4, 3, 2]` means `4 + 3x + 2x²`. The list has at least one entry. Write two functions:

- `slope(coefficients, x)` returns the derivative of the polynomial at the point `x`.
- `slope_of_square(coefficients, x)` returns the derivative of the **square** of the polynomial at `x`. Use the chain rule. For `[1, 2]` this is the example from the lesson, `(2 * x + 1) ** 2`.

Return exact numbers, not a nudge.

```python starter
def slope(coefficients, x):
    # c * x ** n has the derivative c * n * x ** (n - 1)
    ...


def slope_of_square(coefficients, x):
    # Outer derivative times inner derivative
    ...
```

```python solution
def slope(coefficients, x):
    return sum(c * n * x ** (n - 1) for n, c in enumerate(coefficients) if n > 0)


def slope_of_square(coefficients, x):
    inner = sum(c * x**n for n, c in enumerate(coefficients))
    return 2 * inner * slope(coefficients, x)
```

```python checks
slope([4, 3, 2], 1)  # => 7
slope([1, 1, 1, 1], 2)  # => 17
slope([9], 3)  # => 0
slope([0, 5], 0)  # => 5
slope_of_square([1, 2], 1)  # => 12
slope_of_square([-5, 0, 1], 3)  # => 48
```

# Hints

- The position of a coefficient in the list is its power `n`. `enumerate(coefficients)` gives you both. Handle one term at a time and add the results.
- The first entry is a plain number, so its derivative is 0. Skip it. Otherwise you compute `0 ** -1` at `x = 0`, and Python raises a `ZeroDivisionError`.
- For the square, the outer derivative is 2 times the value of the polynomial, and the inner derivative is what `slope` returns. Multiply the two.

# Learn more

- video | [The paradox of the derivative](https://www.youtube.com/watch?v=9vKqVkMQHKk) | 3Blue1Brown | What a rate of change at one moment means.
- video | [Visualizing the chain rule and product rule](https://www.youtube.com/watch?v=YG15m2VwSjA&t=521s) | 3Blue1Brown | From 8:41: the chain rule.
- read | [Mathematics for Machine Learning](https://mml-book.github.io/) | Deisenroth, Faisal and Ong | A free textbook, with a chapter on vector calculus.
