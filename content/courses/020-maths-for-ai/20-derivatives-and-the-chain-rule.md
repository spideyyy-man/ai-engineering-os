---
title: Derivatives and the chain rule
minutes: 10
keywords: calculus derivative slope partial derivative
---

A **derivative** tells you how fast the output changes when you nudge the input. If the derivative is 6, a nudge of 0.01 changes the output by about 0.06.

You need only a few rules:

- `x ** n` has the derivative `n * x ** (n - 1)`, so `x ** 2` gives `2 * x`.
- A constant factor stays: `5 * x` gives `5`.
- A sum is handled term by term.
- **Chain rule**: for a function inside another, multiply the two derivatives.

A **gradient** is a vector with one derivative per input. It points in the direction of steepest increase, which is why training steps go the other way.

## Worked example

Take `loss = (2 * w + 1) ** 2` at `w = 1`:

- The inner part is `2 * 1 + 1 = 3`.
- The outer derivative is `2 * 3 = 6`.
- The inner derivative is `2`.
- The chain rule gives `6 * 2 = 12`.

Check it with a nudge: at `w = 1.001` the loss is `3.002 ** 2 = 9.012004`. It rose by about 0.012 for a nudge of 0.001, so the slope is about 12.

With two inputs, take one derivative at a time and hold the other input still. For `a ** 2 + 3 * b`, the gradient at `a = 2`, `b = 5` is `[4, 3]`.

## Common mistakes

- Forgetting the inner derivative. It is the most frequent error with the chain rule.
- Thinking a derivative of 0 means a minimum. It can also be a maximum or a flat stretch.

# Exercise

A polynomial is given by its coefficients: `[4, 3, 2]` means `4 + 3x + 2x²`. Write `slope(coefficients, x)`, which returns its derivative at `x`.

```js starter
function slope(coefficients, x) {
  // c * x ** n has the derivative c * n * x ** (n - 1)
}
```

```js solution
function slope(coefficients, x) {
  return coefficients.reduce((sum, c, n) => (n ? sum + c * n * x ** (n - 1) : sum), 0);
}
```

```js checks
slope([4, 3, 2], 1) // => 7
slope([0, 0, 1], 5) // => 10
slope([9], 3) // => 0
slope([1, 1, 1, 1], 2) // => 17
slope([0, 5], 0) // => 5
```

# Learn more

- video | [The paradox of the derivative](https://www.youtube.com/watch?v=9vKqVkMQHKk) | 3Blue1Brown | What a rate of change at one moment means.
- video | [Visualizing the chain rule and product rule](https://www.youtube.com/watch?v=YG15m2VwSjA&t=521s) | 3Blue1Brown | From 8:41: the chain rule.
- read | [Mathematics for Machine Learning](https://mml-book.github.io/) | Deisenroth, Faisal and Ong | A free textbook, with a chapter on vector calculus.
