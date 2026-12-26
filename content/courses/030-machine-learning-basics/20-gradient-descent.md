---
title: Gradient descent
minutes: 10
---

The **gradient** says how the loss changes as each weight changes. Gradient descent steps the other way:

```python
w = w - learning_rate * gradient
```

The **learning rate** matters most. Too high and the loss jumps around or explodes; too low and training crawls. In practice we estimate the gradient on a small **mini-batch**, which is noisy but far cheaper than using all the data for each step.

## Worked example

Minimise `loss = (w - 3)^2`, whose gradient is `2 * (w - 3)`. Start at `w = 0` with a learning rate of 0.1:

- Step 1: the gradient is -6, so `w = 0 + 0.6 = 0.6`.
- Step 2: the gradient is -4.8, so `w = 1.08`.
- Step 3: the gradient is -3.84, so `w = 1.464`.

Each step covers a fifth of the remaining distance to 3. With a learning rate of 1.1 the distance would grow by a fifth every step instead, and training would diverge.

## Common mistakes

- Changing the batch size without looking at the learning rate again. The two are linked.
- Judging progress from one batch. Mini-batch loss is noisy, so look at an average over many steps.

In practice most models are trained with **Adam** or AdamW, which adapt the step size for each weight.

# Exercise

Write `fit(xs, ys, learningRate, steps)`. It fits `y = w * x` by gradient descent on the mean squared error, starting from `w = 0`, and returns `w`. The gradient is the mean of `2 * (w * x - y) * x`.

```js starter
function fit(xs, ys, learningRate, steps) {
  let w = 0;
  // Repeat: work out the gradient, then step the other way
  return w;
}
```

```js solution
function fit(xs, ys, learningRate, steps) {
  let w = 0;
  for (let step = 0; step < steps; step++) {
    const gradient = xs.reduce((sum, x, i) => sum + 2 * (w * x - ys[i]) * x, 0) / xs.length;
    w -= learningRate * gradient;
  }
  return w;
}
```

```js checks
fit([1], [1], 0.25, 1) // => 0.5
fit([1], [1], 0.25, 2) // => 0.75
Number(fit([1, 2, 3], [2, 4, 6], 0.05, 200).toFixed(3)) // => 2
Math.abs(fit([1, 2, 3], [2, 4, 6], 0.5, 50)) > 1000 // => true
```

# Learn more

- video | [Gradient descent, how neural networks learn](https://www.youtube.com/watch?v=IHZwWFHWa-w&t=415s) | 3Blue1Brown | From 6:55: gradient descent, shown visually.
- read | [Linear regression: Gradient descent](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent) | Google Machine Learning Crash Course | A worked example, step by step.
