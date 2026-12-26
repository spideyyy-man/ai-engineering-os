---
title: From a neuron to a training loop
minutes: 14
keywords: autograd MLP training loop zero grad learning rate step micrograd
---

You have an engine that finds gradients. Gradients alone do not learn anything, though. This lesson adds the two missing parts: a network to train, and the loop that trains it. Both are short, and the loop has one bug that almost everyone writes once.

## Neuron, layer, network

- A **neuron** multiplies each input by a weight, adds a bias and applies an activation.
- A **layer** is a list of neurons that see the same inputs.
- A **multi-layer perceptron (MLP)** feeds each layer into the next.

In code, a neuron is a few lines on top of the `Value` class:

```python
class Neuron:
    def __init__(self, inputs):
        self.w = [Value(random.uniform(-1, 1)) for _ in range(inputs)]
        self.b = Value(0)

    def __call__(self, x):
        total = self.b
        for w, value in zip(self.w, x):
            total = total + w * value
        return total.relu()
```

## Counting parameters

A network has 3 inputs, two layers of 4 neurons and 1 output. Each neuron has one weight per input, plus a bias:

- First layer: 4 x (3 + 1) = 16
- Second layer: 4 x (4 + 1) = 20
- Output: 1 x (4 + 1) = 5

That is **41 parameters**.

## The loop

Training repeats four steps:

1. **Forward:** run the network and calculate the loss.
2. **Zero:** set every gradient to 0.
3. **Backward:** fill in the gradients, starting from the loss.
4. **Update:** move each parameter a small step against its gradient.

This program runs as it is, with Andrej Karpathy's small engine (`pip install micrograd`):

```python
from micrograd.nn import MLP

net = MLP(3, [4, 4, 1])       # the 41 parameters from above
data = [([2.0, 3.0, -1.0], 1.0), ([3.0, -1.0, 0.5], -1.0),
        ([0.5, 1.0, 1.0], -1.0), ([1.0, 1.0, -1.0], 1.0)]

for step in range(100):
    loss = sum((net(x) - y) ** 2 for x, y in data)
    for p in net.parameters():
        p.grad = 0.0
    loss.backward()
    for p in net.parameters():
        p.data -= 0.01 * p.grad
    if step % 10 == 0:
        print(step, loss.data)
```

The weights start at random values, so your numbers will differ from run to run. The loss should fall in nearly every run.

The minus sign in the update matters. The gradient points to where the loss **rises**, and we want it to fall.

Large language models have billions of parameters, and the loop is the same. They differ in the loss, which is cross-entropy for the next token, and in a smarter update rule such as AdamW.

```check
Someone moves the "set every gradient to 0" step to the place between backward and update. What happens?
- [ ] Nothing changes, because the gradients are reset once per step anyway
- [ ] Gradients pile up from step to step, and the steps get too long
- [x] The loss never changes, because every update uses a gradient of 0
- [ ] Python raises an error, because the gradients no longer exist
> The gradients are wiped right after they were computed, so each weight moves by 0.01 x 0. Zeroing is safe anywhere between one update and the next backward pass.
```

## The missing zero

Suppose the true gradient is 2 on each of three steps. With the reset, the steps use 2, 2 and 2, which is 6 in total. Without it, gradients pile up as 2, 4 and 6, which is 12. You take steps that are too large, and they keep growing.

This bug is hard to see, because a simple problem may still train. In the lecture linked below, Karpathy makes this exact mistake on camera, gets a low loss anyway, and only then notices it.

> [!TIP]
> When a loss looks strange, print one gradient for three steps. Values that grow in regular steps, such as 2, 4, 6, point to a missing reset.

## Choosing the step size

- **Too small:** the loss falls, but slowly.
- **Too large:** the step jumps past the low point, and the loss can shoot up.
- **What to do:** start small, raise it until the loss becomes unstable, then go back a little.

```check
The loss above is a sum over the examples. You go from 4 examples to 400 of the same kind and keep the learning rate. What is likely?
- [ ] Training becomes 100 times slower to converge
- [x] The loss shoots up, because the gradients are about 100 times larger
- [ ] Nothing changes, because the learning rate is the same
- [ ] The gradients cancel out, because there are more examples
> Each example adds its own gradient to the sum, so the steps become about 100 times longer. Use the mean instead of the sum, and the step size no longer depends on the number of examples.
```

## Common mistakes

- **Taking a falling loss as proof that the code is right.** Test the gradients with a nudge too.
- **Updating the inputs as well as the parameters.** The data also gets gradients, but it is fixed.
- **Using this engine for real work.** One object per number is good for learning and very slow. PyTorch does the same with whole arrays.

# Objectives

- count the parameters of a small network
- put the four steps of a training loop in a working order
- recognise a missing gradient reset from its symptoms

# Exercise

Write `train(data, rate, steps)` for the model `w * x + b`, using the engine in the starter. `data` is a list of `(x, y)` pairs with at least one entry. The loss is the **sum** of the squared errors, not the mean. Start with `w` and `b` at 0. In each step, run the four parts of the loop on all the data. Return the numbers `w.data` and `b.data` after the last step, without rounding.

The engine adds to `grad` on every backward pass and never resets it, just like PyTorch.

```python starter
class Value:
    """The engine from the last two lessons. It is complete."""

    def __init__(self, data, inputs=(), op=""):
        self.data = data
        self.inputs = inputs
        self.op = op
        self.grad = 0.0

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data + other.data, (self, other), "+")

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data * other.data, (self, other), "*")

    def __sub__(self, other):
        return self + other * -1

    __radd__ = __add__
    __rmul__ = __mul__

    def in_order(self, seen):
        if self not in seen:
            seen.add(self)
            for source in self.inputs:
                yield from source.in_order(seen)
            yield self

    def backward(self):
        self.grad = 1.0
        for node in reversed(list(self.in_order(set()))):
            if node.op:
                a, b = node.inputs
                a.grad += node.grad * (b.data if node.op == "*" else 1)
                b.grad += node.grad * (a.data if node.op == "*" else 1)


def train(data, rate, steps):
    w, b = Value(0.0), Value(0.0)
    for _ in range(steps):
        ...  # forward, zero, backward, update
    return w.data, b.data
```

```python solution
class Value:
    """The engine from the last two lessons. It is complete."""

    def __init__(self, data, inputs=(), op=""):
        self.data = data
        self.inputs = inputs
        self.op = op
        self.grad = 0.0

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data + other.data, (self, other), "+")

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data * other.data, (self, other), "*")

    def __sub__(self, other):
        return self + other * -1

    __radd__ = __add__
    __rmul__ = __mul__

    def in_order(self, seen):
        if self not in seen:
            seen.add(self)
            for source in self.inputs:
                yield from source.in_order(seen)
            yield self

    def backward(self):
        self.grad = 1.0
        for node in reversed(list(self.in_order(set()))):
            if node.op:
                a, b = node.inputs
                a.grad += node.grad * (b.data if node.op == "*" else 1)
                b.grad += node.grad * (a.data if node.op == "*" else 1)


def train(data, rate, steps):
    w, b = Value(0.0), Value(0.0)
    for _ in range(steps):
        errors = [w * x + b - y for x, y in data]
        loss = sum(error * error for error in errors)
        for p in (w, b):
            p.grad = 0.0
        loss.backward()
        for p in (w, b):
            p.data -= rate * p.grad
    return w.data, b.data
```

```python checks
train([(1, 3)], 0.1, 0)  # => (0, 0)
train([(1, 3)], 0.1, 1)  # => (0.6, 0.6)
train([(1, 3)], 0.1, 2)  # => (0.96, 0.96)
train([(1, 3), (2, 5)], 0.01, 1)  # => (0.26, 0.16)
train([(0, 1), (1, 3), (2, 5)], 0.05, 300)  # => (2, 1)
```

# Hints

- For one pair, the error is `w * x + b - y`. The engine has no `**`, so square it with `error * error`. `sum` works on `Value` objects, because the engine accepts plain numbers.
- Call `loss.backward()` once per step, on the sum over all pairs. If one step is right and two steps are not, look for the missing reset.
- Update with `w.data -= rate * w.grad`. If you write `w = w - rate * w.grad` instead, `w` becomes a new calculated node, and the graph grows with every step.

# Learn more

- video | [Building micrograd](https://www.youtube.com/watch?v=VMj-3S1tku0&t=6660s) | Andrej Karpathy | From 1:51:00: the loss, the parameters and the training loop. The zero-grad bug is at 2:10:28.
- read | [micrograd](https://github.com/karpathy/micrograd) | Andrej Karpathy | The finished engine, short enough to read in one sitting.
