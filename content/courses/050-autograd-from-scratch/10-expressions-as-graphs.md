---
title: Expressions as graphs
minutes: 11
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

Python calls `__add__` when it sees `+` between two `Value` objects, and `__mul__` for `*`. Now `a * b + c` does more than calculate. It also remembers how the answer was made.

Real frameworks work on whole arrays, because that is much faster. Working with single numbers shows the same idea without the shapes getting in the way.

## Worked example

Take `L = (a * b + c) * f`. The **forward pass** fills in the values from the inputs to the output:

```python
a, b, c, f = Value(3), Value(-2), Value(7), Value(4)

e = a * b      # -6
d = e + c      # 1
L = d * f      # 4

print(L.data)                          # 4
print(L.op, L.inputs == (d, f))        # * True
print([node.data for node in d.inputs])   # [-6, 7]
```

From `L` you can walk back through `inputs` to every number that played a part. The graph has four inputs and three calculated nodes. Every deep network is this picture with far more nodes.

```check
You run y = a * b + a with two Value objects, a and b. How many nodes does the graph have?
- [ ] 3: a, b and y
- [x] 4: a, b, the product and y
- [ ] 5: a twice, b, the product and y
- [ ] 2: only a and b, because the rest is computed from them
> Each operation makes one new node, so there are two besides the inputs. Using a twice does not copy it: two arrows lead to the same object. This detail decides whether the gradients come out right in the next lesson.
```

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

## Common mistakes

- **Mixing in plain numbers.** `a + 2` fails with the class above, because `2` has no `data`. A full engine turns plain numbers into nodes first.
- **Thinking this works only for neural networks.** It works for any expression built from operations with known derivatives.
- **Keeping whole loss nodes.** Store the plain number instead.

# Objectives

- draw the graph of an expression and fill in its values
- explain what a node must remember, and why
- find a memory leak caused by a graph that is kept alive

# Exercise

A node is either `{ value }` for an input, or `{ op, inputs }` with `op` equal to `"+"` or `"*"` and exactly two input nodes. Write `forward(node)`, which returns the value of the node as a number. Inputs can themselves be calculated nodes, to any depth.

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

# Hints

- The starter already handles inputs. For a calculated node, what do you need before you can add or multiply?
- You need the values of both inputs, and you are writing the function that finds the value of any node.
- Call `forward` on each of the two inputs, then add or multiply the results, depending on `op`.

# Learn more

- video | [Building micrograd](https://www.youtube.com/watch?v=VMj-3S1tku0&t=300s) | Andrej Karpathy | From 5:00: networks as expressions, and why he works with single numbers.
- read | [Automatic differentiation in machine learning: a survey](https://arxiv.org/abs/1502.05767) | Baydin et al., 2015 | What automatic differentiation is, and how it differs from symbolic methods.
