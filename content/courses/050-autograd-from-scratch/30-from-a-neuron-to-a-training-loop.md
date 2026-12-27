---
title: From a neuron to a training loop
minutes: 12
keywords: autograd MLP training loop zero grad learning rate step micrograd
---

You have an engine that finds gradients. Gradients alone do not learn anything, though. This lesson adds the two missing parts: a network to train, and the loop that trains it. Both are short, and the loop has one bug that almost everyone writes once.

First the engine, so that you can train on this page. It is the one from the last two lessons in a shorter form: each node stores its inputs together with the local derivative, so `backward` needs no rule for each operation.

```python run
class Value:
    def __init__(self, data, inputs=()):
        self.data, self.inputs, self.grad = data, inputs, 0.0

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data + other.data, [(self, 1), (other, 1)])

    __radd__ = __add__

    def __mul__(self, other):
        return Value(self.data * other.data, [(self, other.data), (other, self.data)])

    def relu(self):
        return Value(max(0, self.data), [(self, self.data > 0)])

    def in_order(self, seen):
        if self not in seen:
            seen.add(self)
            for source, _ in self.inputs:
                yield from source.in_order(seen)
            yield self

    def backward(self):
        self.grad = 1.0
        for node in reversed(list(self.in_order(set()))):
            for source, slope in node.inputs:
                source.grad += slope * node.grad

x = Value(3)
(x * x + x).backward()
x.grad
```

It prints 7, the answer you worked out in the last lesson.

## Neuron, layer, network

- A **neuron** multiplies each input by a weight, adds a bias and applies an activation.
- A **layer** is a list of neurons that see the same inputs.
- A **multi-layer perceptron (MLP)** feeds each layer into the next.

In code, that is a few lines on top of the `Value` class:

```python run
import random

class Neuron:
    def __init__(self, inputs, bend):
        self.w = [Value(random.uniform(-1, 1)) for _ in range(inputs)]
        self.b = Value(0.0)
        self.bend = bend

    def __call__(self, x):
        total = self.b
        for w, value in zip(self.w, x):
            total = total + w * value
        return total.relu() if self.bend else total

random.seed(1)
sizes = [3, 4, 4, 1]       # 3 inputs, two layers of 4, 1 output
net = [[Neuron(n, bend=size > 1) for _ in range(size)]
       for n, size in zip(sizes, sizes[1:])]
parameters = [p for layer in net for neuron in layer
              for p in neuron.w + [neuron.b]]
len(parameters)
```

The output neuron has no activation, so it can give any number.

## Counting parameters

Where do the 41 parameters come from? Each neuron has one weight per input, plus a bias:

- First layer: 4 x (3 + 1) = 16
- Second layer: 4 x (4 + 1) = 20
- Output: 1 x (4 + 1) = 5

**Try it:** work out the number for `sizes = [3, 8, 8, 1]`, then check it in the block above. Press **Undo my changes** before you go on.

## The loop

Training repeats four steps:

1. **Forward:** run the network and calculate the loss.
2. **Zero:** set every gradient to 0.
3. **Backward:** fill in the gradients, starting from the loss.
4. **Update:** move each parameter a small step against its gradient.

Four examples are enough to watch it learn:

```python run
data = [([2.0, 3.0, -1.0], 1.0), ([3.0, -1.0, 0.5], -1.0),
        ([0.5, 1.0, 1.0], -1.0), ([1.0, 1.0, -1.0], 1.0)]

def predict(x):
    x = [Value(number) for number in x]
    for layer in net:
        x = [neuron(x) for neuron in layer]
    return x[0]

for step in range(100):
    errors = [predict(x) + -y for x, y in data]     # 1. forward
    loss = sum(error * error for error in errors)
    for p in parameters:                            # 2. zero
        p.grad = 0.0
    loss.backward()                                 # 3. backward
    for p in parameters:                            # 4. update
        p.data -= 0.01 * p.grad
    if step % 10 == 0:
        print(f"step {step:2}  loss {loss.data:.4f}")

print([round(predict(x).data, 2) for x, y in data])
```

The last line shows the four predictions. They should come close to 1, -1, -1 and 1.

**Try it:** press **Run** again. The network goes on learning from where it stopped. To start afresh, run the block with the neurons first. A different number in `random.seed` gives other starting weights and another curve.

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

**Try it:** in the block above, replace `p.grad = 0.0` with `pass`. Run the block with the neurons, then the loop. The loss falls at first, then climbs and jumps around, and in the end all four predictions are the same.

It is not always this clear, because a simple problem may still train. In the lecture linked below, Karpathy makes this exact mistake on camera, gets a low loss anyway, and only then notices it.

> [!TIP]
> When a loss looks strange, print one gradient for three steps. Values that grow in regular steps, such as 2, 4, 6, point to a missing reset.

## Choosing the step size

- **Too small:** the loss falls, but slowly.
- **Too large:** the step jumps past the low point, and the loss can shoot up.
- **What to do:** start small, raise it until the loss becomes unstable, then go back a little.

**Try it:** put the reset back and change 0.01 to 0.1. Run the neurons, then the loop. The loss sticks at exactly 4 and every prediction is 0. The first long steps pushed every unit of the second hidden layer below 0 for all four examples. ReLU then passes nothing on, and no gradient comes back to repair them.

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
