---
title: Expressions as graphs
minutes: 11
keywords: autograd computation graph micrograd value node forward pass
---

A neural network is one large mathematical expression. It takes the data and the weights as inputs and gives a loss as its output. A framework such as PyTorch records that expression while it runs, as a **graph**.

Each node in the graph stores four things:

- its **value**, the number it holds
- its **inputs**, the nodes it was made from
- its **operation**, such as plus or times
- its **gradient**, which starts at 0 and is filled in later

Real frameworks work on whole arrays, because that is much faster. Working with single numbers shows the same idea without the shapes getting in the way.

```python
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
```

Now `a * b + c` does more than calculate. It also remembers how the answer was made.

## Worked example

Take `L = (a * b + c) * f` with `a = 3`, `b = -2`, `c = 7` and `f = 4`. The **forward pass** fills in the values from the inputs to the output:

- `e = a * b = -6`
- `d = e + c = 1`
- `L = d * f = 4`

The graph has four inputs and three calculated nodes. Every deep network is this picture with far more nodes.

## Why the graph matters

- Each operation needs to know only its own small rule. Nobody has to write the derivative of the whole network.
- Any mix of operations works, so you can change a model without working out new formulas.
- The recorded values are needed again on the way back. That is why training uses more memory than running a model.

## Common mistakes

- Thinking this works only for neural networks. It works for any expression built from operations with known derivatives.
- Keeping results from many steps, for example adding whole loss nodes to a list for a chart. Each one holds on to its graph. Store the plain number instead.

# Exercise

A node is either `{ value }` for an input, or `{ op, inputs }` with `op` equal to `"+"` or `"*"` and two input nodes. Write `forward(node)`, which returns the value of the node.

```js starter
function forward(node) {
  if (!node.op) return node.value;
  return 0;
}
```

```js solution
function forward(node) {
  if (!node.op) return node.value;
  const [a, b] = node.inputs.map(forward);
  return node.op === "+" ? a + b : a * b;
}
```

```js checks
forward({ op: "+", inputs: [{ value: 2 }, { value: 5 }] }) // => 7
forward({ op: "*", inputs: [{ value: 3 }, { value: -2 }] }) // => -6
forward({ op: "*", inputs: [{ op: "+", inputs: [{ op: "*", inputs: [{ value: 3 }, { value: -2 }] }, { value: 7 }] }, { value: 4 }] }) // => 4
```

# Learn more

- video | [Building micrograd](https://www.youtube.com/watch?v=VMj-3S1tku0&t=300s) | Andrej Karpathy | From 5:00: networks as expressions, and why he works with single numbers.
- read | [Automatic differentiation in machine learning: a survey](https://arxiv.org/abs/1502.05767) | Baydin et al., 2015 | What automatic differentiation is, and how it differs from symbolic methods.
