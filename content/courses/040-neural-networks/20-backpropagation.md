---
title: Backpropagation
minutes: 10
keywords: backprop chain rule gradient backward pass numerical gradient check zero_grad
---

To train a network you need the gradient for every weight. You could nudge each weight and run the network again, but with a million weights that is a million runs for a single step. **Backpropagation** gets all the gradients from one pass forward and one pass back.

## The idea

Backpropagation is the chain rule, applied from the loss back to the inputs. Each operation needs to know only its own **local derivative**: how its output changes when its input changes. It receives a gradient from the operation after it, multiplies by the local derivative, and passes the result on.

For `loss = (w * x - y) ** 2` with `w = 2`, `x = 3`, `y = 5`:

- Forward: `w * x = 6`, error `= 1`, loss `= 1`.
- Backward: d loss / d error `= 2 * 1 = 2`, and d error / d w `= x = 3`.
- The gradient for `w` is `2 * 3 = 6`.

Read "d loss / d error" as "how the loss changes when the error changes".

## Two layers

Now a small network with two weights: `h = relu(w1 * x)`, then `loss = (w2 * h - y) ** 2`. Take `x = 2`, `w1 = 1.5`, `w2 = 2`, `y = 5`.

**Forward:** `w1 * x = 3`, `h = 3`, `w2 * h = 6`, error `= 1`, loss `= 1`.

**Backward**, from the end to the start:

| Step | Local derivative | Gradient |
|---|---|---|
| error | `2 * error = 2` | 2 |
| `w2` | `h = 3` | 2 x 3 = **6** |
| `h` | `w2 = 2` | 2 x 2 = 4 |
| before ReLU | 1, because the input is above 0 | 4 x 1 = 4 |
| `w1` | `x = 2` | 4 x 2 = **8** |

Go through the same numbers one step at a time.

```widget
backpropagation
```

The gradient of 2 at the error was computed once and used for both weights. In a deep network, this sharing is what saves the work.

Notice also that the backward pass needed `h`, `x` and the error from the forward pass. These values must be kept, which is one reason why training needs much more memory than running a finished model.

```check
In this network, change w1 to -1.5 and keep the rest. What is the gradient for w1 now?
- [ ] -8, because the sign of w1 has changed
- [x] 0, because ReLU outputs 0 there and has a slope of 0
- [ ] 8, because the gradient does not depend on w1
- [ ] It does not exist, because ReLU has no derivative
> w1 * x is -3, so ReLU gives 0 and its slope there is 0. That 0 multiplies everything behind it. A unit that is below 0 for every input stops learning, which is known as a dead ReLU.
```

## Check it with a nudge

You can test a gradient without calculus. Nudge the weight and measure:

```python run
def loss(w1, w2, x=2, y=5):
    h = max(0, w1 * x)
    return (w2 * h - y) ** 2

w1 = 1.5
w2 = 2
n = 0.001
print("w1:", round((loss(w1 + n, w2) - loss(w1 - n, w2)) / (2 * n), 3))
print("w2:", round((loss(w1, w2 + n) - loss(w1, w2 - n)) / (2 * n), 3))
```

Both numbers agree with the table.

**Try it:** set `w1` to -1.5, as in the question. Both gradients are 0: nothing gets through the ReLU in either direction.

This **numerical gradient check** needs two forward passes per weight, so it is far too slow for training. It is a good way to test backward code you wrote yourself.

## Train a network

The rule about the two switches needs a hidden layer. Here backpropagation finds the weights. The backward part is the table from above, with matrices in place of single numbers:

```python run
import numpy as np

rng = np.random.default_rng(0)
x = np.array([[0, 0], [1, 0], [0, 1], [1, 1]])
y = np.array([[0], [1], [1], [0]])
W1, b1 = rng.normal(size=(2, 8)), np.zeros(8)
W2, b2 = rng.normal(size=(8, 1)), 0.0

for step in range(201):
    h = np.maximum(0, x @ W1 + b1)          # forward
    error = h @ W2 + b2 - y
    if step % 40 == 0:
        print(f"step {step:3}  loss {(error ** 2).mean():.4f}")
    d_error = 2 * error / 4                 # backward
    d_before = (d_error @ W2.T) * (h > 0)
    W2 -= 0.1 * h.T @ d_error               # update
    b2 -= 0.1 * d_error.sum()
    W1 -= 0.1 * x.T @ d_before
    b1 -= 0.1 * d_before.sum(axis=0)

y, h @ W2 + b2
```

`h > 0` is the slope of ReLU: 1 where the unit is on, 0 where it is off. Everything the backward part needs was computed in the forward part.

**Try it:** start both weight matrices at the same value, with `np.ones((2, 8))` and `np.ones((8, 1))`. All eight units then get the same updates and stay copies of each other. The network ends at 0.5 for every case, no better than a single linear layer. This is why weights start at random values.

## What a framework does

PyTorch records the forward pass and does the backward steps for you:

```python
optimizer.zero_grad()            # forget the old gradients
loss = loss_fn(model(x), y)      # forward
loss.backward()                  # backward: fills in every gradient
optimizer.step()                 # update the weights
```

You will rarely write backward code by hand. You need to understand it to find out why a gradient is zero, missing or huge.

```check
A layer computes w * x, and the input x happens to be 0 for this example. What does this example teach the weight w?
- [ ] To grow, because the output is too small
- [ ] To shrink towards 0, like the input
- [x] Nothing, because its gradient is 0
- [ ] Nothing, unless the loss is above 1
> The local derivative for w is x. If x is 0, changing w does not change the output, so the gradient is 0 whatever the loss is. The weight learns only from examples where its input is active.
```

## Common mistakes

- **Forgetting to reset gradients between steps.** PyTorch adds new gradients to the old ones until you call `optimizer.zero_grad()`.
- **Dropping a path.** If a value is used in two places, its gradient is the **sum** of the gradients from both.
- **Confusing two jobs.** Backpropagation only computes gradients. Changing the weights is the job of gradient descent or Adam.

# Objectives

- compute the gradients of a two-layer network by hand
- check a gradient with a small nudge in code
- explain why a weight can get a gradient of 0

# Exercise

Take the two-layer network from the lesson and add a bias to its first layer:

- `h = relu(w1 * x + b)`
- `loss = (w2 * h - y) ** 2`

Write `gradients(w1, b, w2, x, y)`. It returns the derivatives of the loss for `w1`, `b` and `w2`, in this order, as a tuple. Use the chain rule, not a nudge. The slope of ReLU is 1 above 0, and 0 otherwise.

```python starter
def gradients(w1, b, w2, x, y):
    # Forward
    before_relu = w1 * x + b
    h = max(0, before_relu)
    error = w2 * h - y

    # Backward, from the error to the inputs
    return 0, 0, 0
```

```python solution
def gradients(w1, b, w2, x, y):
    # Forward
    before_relu = w1 * x + b
    h = max(0, before_relu)
    error = w2 * h - y

    # Backward, from the error to the inputs
    d_error = 2 * error
    d_w2 = d_error * h
    d_h = d_error * w2
    d_before_relu = d_h if before_relu > 0 else 0
    return d_before_relu * x, d_before_relu, d_w2
```

```python checks
gradients(1.5, 0, 2, 2, 5)  # => (8, 4, 6)
gradients(1, 1, 2, 2, 4)  # => (16, 8, 12)
gradients(1, 0, -1, 2, 1)  # => (12, 6, -12)
gradients(-1.5, 0, 2, 2, 5)  # => (0, 0, 0)
```

# Hints

- Follow the table in the lesson from top to bottom. The first check is the same example, so you can compare every step.
- All three gradients share a factor: the derivative of the loss for the error, which is twice the error. For `w2`, multiply it by `h`.
- To reach the first layer, multiply by `w2` and then by the slope of ReLU. How much does `w1 * x + b` change when `w1` goes up by 1? And when `b` goes up by 1?

# Learn more

- video | [Building micrograd](https://www.youtube.com/watch?v=VMj-3S1tku0&t=1930s) | Andrej Karpathy | From 32:10: backpropagation by hand. At 1:22:28: the bug of a value used in two places.
- read | [Backpropagation, intuitions](https://cs231n.github.io/optimization-2/) | Stanford CS231n | The chain rule on small computation graphs.
