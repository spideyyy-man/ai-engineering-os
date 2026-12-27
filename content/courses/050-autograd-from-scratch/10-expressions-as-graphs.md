---
title: Expressions as graphs
minutes: 12
keywords: autograd computation graph micrograd value node forward pass
---

In the last course you worked out gradients by hand for a network with two weights. For a real network that would take years, and each change to the model would mean starting again. An **autograd** engine does it for any model, automatically. In this course you build one.

The first step is to notice that a neural network is one large mathematical expression. It takes the data and the weights as inputs and gives a loss as its output. A framework such as PyTorch records that expression while it runs, as a **graph**.

## What a node stores

Each node in the graph stores four things:

- its **value**, the number it holds
- its **inputs**, the nodes it was made from
- its **operation**, such as plus or times
- its **gradient**, which starts at 0 and is filled in later

```python run
class Value:
    def __init__(self, data, inputs=(), op=""):
        self.data = data
        self.inputs = inputs
        self.op = op
        self.grad = 0.0

    def __add__(self, other):
        return Value(self.data + other.data, (self, other), "+")

    def __mul__(self, other):
        return Value(self.data * other.data, (self, other), "*")

y = Value(2) + Value(5)
print(y.data, y.op, [node.data for node in y.inputs])
```

Python calls `__add__` when it sees `+` between two `Value` objects, and `__mul__` for `*`. Now `a * b + c` does more than calculate. It also remembers how the answer was made.

Real frameworks work on whole arrays, because that is much faster. Working with single numbers shows the same idea without the shapes getting in the way.

## Worked example

Take `L = (a * b + c) * f`. The **forward pass** fills in the values from the inputs to the output:

```python run
a, b, c, f = Value(3), Value(-2), Value(7), Value(4)

e = a * b
d = e + c
L = d * f

def show(node, indent=""):
    print(f"{indent}{node.op or 'input'}  {node.data}")
    for source in node.inputs:
        show(source, indent + "    ")

show(L)
```

`show` starts at `L` and walks back through `inputs` to every number that played a part. The graph has four inputs and three calculated nodes. Every deep network is this picture with far more nodes.

**Try it:** change the last calculation to `L = d * f + a`. The graph gets one more operation on top, and `a` is printed in two places.

```check
You run y = a * b + a with two Value objects, a and b. How many nodes does the graph have?
- [ ] 3: a, b and y
- [x] 4: a, b, the product and y
- [ ] 5: a twice, b, the product and y
- [ ] 2: only a and b, because the rest is computed from them
> Each operation makes one new node, so there are two besides the inputs. Using a twice does not copy it: two arrows lead to the same object. This detail decides whether the gradients come out right in the next lesson.
```

Ask Python whether the two really are one object:

```python run
y = a * b + a
product, second = y.inputs

show(y)
print("same object:", product.inputs[0] is second)
```

The print-out shows `a` once for each arrow. In memory there is only one.

## Why record the graph?

- Each operation needs to know only its own small rule. Nobody has to write the derivative of the whole network.
- Any mix of operations works, so you can change a model without working out new formulas.
- The recorded values are needed again on the way back. That is why training uses more memory than running a model.

The graph is built fresh on each forward pass. An `if` or a loop in your Python code is no problem: the graph records whatever actually ran.

When you only want an answer and no training, recording is waste. PyTorch lets you switch it off with `torch.no_grad()`.

```check
You want to plot the loss, so after each step you run losses.append(loss), where loss is a graph node. After a few thousand steps you are out of memory. Why?
- [ ] A list of a few thousand numbers is too large for memory
- [ ] The weights are copied each time the loss is computed
- [ ] The gradients in the list were never set back to 0
- [x] Each loss keeps its whole graph alive through its inputs
> The loss node points to its inputs, those point to theirs, and so on. As long as the list holds the loss, nothing behind it can be freed. Store the plain number: loss.data here, or loss.item() in PyTorch.
```

You can count the nodes that Python cannot free:

```python run
import gc

def alive():
    return sum(isinstance(thing, Value) for thing in gc.get_objects())

kept, loss = [], None
before = alive()
for step in range(1000):
    loss = (a * b + c) * f
    kept.append(loss)
print("extra nodes in memory:", alive() - before)
```

A thousand losses keep 3,000 nodes alive, because each graph has three calculated nodes.

**Try it:** append `loss.data` instead, and run it again. Only the 3 nodes of the last graph are left.

## Common mistakes

- **Mixing in plain numbers.** `a + 2` fails with the class above, because `2` has no `data`. A full engine turns plain numbers into nodes first, and you will do that in the exercise.
- **Thinking this works only for neural networks.** It works for any expression built from operations with known derivatives.
- **Keeping whole loss nodes.** Store the plain number instead.

# Objectives

- draw the graph of an expression and fill in its values
- explain what a node must remember, and why
- find a memory leak caused by a graph that is kept alive

# Exercise

Extend the `Value` class from the lesson, and write a function that walks its graph.

- Make `+` and `*` work between two `Value` objects, and between a `Value` and a plain number on **either** side: `a + 2`, `2 + a`, `a * 2` and `2 * a`. A plain number becomes a node of its own, so every calculated node has exactly two inputs. Set `op` to `"+"` or `"*"`.
- Write `count_nodes(output)`. It returns how many different nodes the graph behind `output` has, including `output` itself. A node that is used twice counts once. Two nodes that hold the same number are still two nodes.

For `2 + a`, Python first asks the number 2, which does not know your class. Then it calls `a.__radd__(2)`. For `2 * a` it calls `a.__rmul__(2)`.

```python starter
class Value:
    def __init__(self, data, inputs=(), op=""):
        self.data = data
        self.inputs = inputs
        self.op = op
        self.grad = 0.0

    def __add__(self, other):
        return Value(self.data + other.data, (self, other), "+")


def count_nodes(output):
    ...
```

```python solution
class Value:
    def __init__(self, data, inputs=(), op=""):
        self.data = data
        self.inputs = inputs
        self.op = op
        self.grad = 0.0

    def __add__(self, other):
        other = as_value(other)
        return Value(self.data + other.data, (self, other), "+")

    def __mul__(self, other):
        other = as_value(other)
        return Value(self.data * other.data, (self, other), "*")

    # The order does not matter for plus and times
    __radd__ = __add__
    __rmul__ = __mul__


def as_value(x):
    return x if isinstance(x, Value) else Value(x)


def count_nodes(output):
    seen = set()
    waiting = [output]
    while waiting:
        node = waiting.pop()
        if node not in seen:
            seen.add(node)
            waiting.extend(node.inputs)
    return len(seen)
```

```python checks
((Value(3) * Value(-2) + Value(7)) * Value(4)).data  # => 4
(2 * Value(3) + 1).data  # => 7
(1 + Value(3) * 2).op  # => "+"
sorted(node.data for node in (2 * Value(3)).inputs)  # => [2, 3]
(lambda a, b: count_nodes(a * b + a))(Value(3), Value(-2))  # => 4
count_nodes(Value(2) + Value(2))  # => 3
count_nodes(Value(5))  # => 1
```

# Hints

- Start with `__mul__`, which looks like `__add__`. Then turn `other` into a `Value` at the start of both methods if it is not one already. `isinstance(other, Value)` tells you.
- `2 + a` and `a + 2` give the same result, so `__radd__` can be the same method: write `__radd__ = __add__` inside the class.
- To count, walk back from the output through `inputs` and put every node in a set. If a node is already in the set, skip it. A set compares these objects by identity, so two nodes with the same number stay separate.

# Learn more

- video | [Building micrograd](https://www.youtube.com/watch?v=VMj-3S1tku0&t=300s) | Andrej Karpathy | From 5:00: networks as expressions, and why he works with single numbers.
- read | [Automatic differentiation in machine learning: a survey](https://arxiv.org/abs/1502.05767) | Baydin et al., 2015 | What automatic differentiation is, and how it differs from symbolic methods.
