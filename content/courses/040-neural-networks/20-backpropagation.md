---
title: Backpropagation
minutes: 12
---

**Backpropagation** is the chain rule applied from the loss back to the inputs. Each operation needs to know only its own local derivative.

For `loss = (w * x - y)^2` with `w = 2`, `x = 3`, `y = 5`:

- Forward: `w * x = 6`, error `= 1`, loss `= 1`.
- Backward: d loss / d error `= 2 * 1 = 2`, and d error / d w `= x = 3`.
- Gradient for `w` is `2 * 3 = 6`.

Frameworks record the forward pass and do these steps for you. The forward values must be kept for the backward pass, which is why training needs much more memory than inference.

## Worked example

Check a gradient without calculus by nudging the weight. With `x = 3`, `y = 5`:

- At `w = 2.001` the loss is `(6.003 - 5)^2 = 1.006009`.
- At `w = 1.999` the loss is `(5.997 - 5)^2 = 0.994009`.
- The slope is `(1.006009 - 0.994009) / 0.002 = 6`, which matches the result above.

This **numerical gradient check** is slow, because it needs two forward passes per weight, but it is a good way to test your own backward code.

## Common mistakes

- Forgetting to reset gradients between steps. PyTorch adds new gradients to the old ones unless you call `optimizer.zero_grad()`.
- Dropping a path. If a value is used in two places, its gradient is the **sum** of the gradients from both.

# Exercise

For `loss = (w * x + b - y)^2`, write `gradients(w, b, x, y)`. It returns `[dw, db]`, the derivatives of the loss for `w` and `b`. Use the chain rule.

```js starter
function gradients(w, b, x, y) {
  const error = w * x + b - y;
  return [0, 0];
}
```

```js solution
function gradients(w, b, x, y) {
  const error = w * x + b - y;
  const dError = 2 * error;
  return [dError * x, dError];
}
```

```js checks
gradients(2, 0, 3, 5) // => [6,2]
gradients(1, 1, 2, 3) // => [0,0]
gradients(1, 0, 2, 5) // => [-12,-6]
```

# Learn more

- video | [Building micrograd](https://www.youtube.com/watch?v=VMj-3S1tku0&t=1930s) | Andrej Karpathy | From 32:10: backpropagation by hand. At 1:22:28: the bug of a value used in two places.
- read | [Backpropagation, intuitions](https://cs231n.github.io/optimization-2/) | Stanford CS231n | The chain rule on small computation graphs.
