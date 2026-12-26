---
title: From a neuron to a training loop
minutes: 13
keywords: autograd MLP training loop zero grad learning rate step
---

With an engine that finds gradients, a network and its training loop need very little code.

A **neuron** multiplies each input by a weight, adds a bias and applies an activation. A **layer** is a list of neurons that see the same inputs. A **multi-layer perceptron** feeds each layer into the next.

Training repeats four steps:

1. **Forward:** run the network and calculate the loss.
2. **Zero:** set every gradient to 0.
3. **Backward:** fill in the gradients, starting from the loss.
4. **Update:** move each parameter a small step against its gradient.

```python
for step in range(20):
    loss = sum((net(x) - y) ** 2 for x, y in data)
    for p in net.parameters():
        p.grad = 0.0
    loss.backward()
    for p in net.parameters():
        p.data -= 0.05 * p.grad
```

The minus sign matters. The gradient points to where the loss **rises**, and we want it to fall.

## Worked example: counting parameters

A network has 3 inputs, two layers of 4 neurons and 1 output. Each neuron has one weight per input, plus a bias:

- First layer: 4 x (3 + 1) = 16
- Second layer: 4 x (4 + 1) = 20
- Output: 1 x (4 + 1) = 5

That is **41 parameters**. Large language models have billions, and the loop is the same. They differ in the loss, which is cross-entropy for the next token, and in a smarter update rule.

## Worked example: the missing zero

Suppose the true gradient is 2 on each of three steps. With the reset, the steps use 2, 2 and 2, which is 6 in total. Without it, gradients pile up as 2, 4 and 6, which is 12. You take steps that are far too large, and they keep growing.

This bug is hard to see, because a simple problem may still train. In the lecture linked below, Andrej Karpathy makes this exact mistake on camera, gets a low loss anyway, and only then notices it.

## Choosing the step size

- **Too small:** the loss falls, but slowly.
- **Too large:** the step jumps past the low point, and the loss can shoot up.
- **What to do:** start small, raise it until the loss becomes unstable, then go back a little.

## Common mistakes

- Taking a falling loss as proof that the code is right. Test the gradients too.
- Updating the inputs as well as the parameters. The data also gets gradients, but it is fixed.

# Exercise

Write `train(data, rate, steps)` for the model `w * x + b`. Start with `w = 0` and `b = 0`. `data` is a list of `[x, y]` pairs, and the loss is the sum of the squared errors. Return `[w, b]` rounded to 3 decimals.

```js starter
function train(data, rate, steps) {
  let w = 0, b = 0;
  for (let step = 0; step < steps; step++) {
    let dw = 0, db = 0; // new gradients for each step
    // Add up the gradients, then update w and b
  }
  return [w, b].map((v) => Number(v.toFixed(3)));
}
```

```js solution
function train(data, rate, steps) {
  let w = 0, b = 0;
  for (let step = 0; step < steps; step++) {
    let dw = 0, db = 0;
    for (const [x, y] of data) {
      const error = w * x + b - y;
      dw += 2 * error * x;
      db += 2 * error;
    }
    w -= rate * dw;
    b -= rate * db;
  }
  return [w, b].map((v) => Number(v.toFixed(3)));
}
```

```js checks
train([[1, 3]], 0.1, 1) // => [0.6,0.6]
train([[1, 3]], 0.1, 2) // => [0.96,0.96]
train([[0, 1], [1, 3], [2, 5]], 0.05, 1000) // => [2,1]
```

# Learn more

- video | [Building micrograd](https://www.youtube.com/watch?v=VMj-3S1tku0&t=6660s) | Andrej Karpathy | From 1:51:00: the loss, the parameters and the training loop. The zero-grad bug is at 2:10:28.
- read | [micrograd](https://github.com/karpathy/micrograd) | Andrej Karpathy | The finished engine, short enough to read in one sitting.
