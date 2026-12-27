---
title: The backward pass
minutes: 12
keywords: autograd backward topological order accumulate gradients
---

You have a graph that remembers how the loss was made. The forward pass gave every node a value. Now each weight needs to know: should I go up or down, and by how much does it matter?

The **backward pass** answers one question for every node: if this value rises a little, how much does the output change? That number is the node's gradient.

## One rule per operation

Start at the output, whose gradient is 1: if it rises by a little, it rises by exactly that. Then walk back through the graph and apply the rule of each operation:

| Operation | What each input gets |
|---|---|
| `a + b` | the node's gradient, unchanged, for both |
| `a * b` | the node's gradient times the value of the *other* input |
| `relu(a)` | the node's gradient if `a > 0`, otherwise 0 |

That is the chain rule, one step at a time. To support a new operation, you add one line to this table.

## Worked example

Use the graph from the last lesson: `L = (a * b + c) * f` with `a = 3`, `b = -2`, `c = 7`, `f = 4`, so `e = a * b = -6`, `d = e + c = 1` and `L = 4`.

1. `L` has gradient 1.
2. `L = d * f`, so `d` gets `f = 4` and `f` gets `d = 1`.
3. `d = e + c`, so `e` and `c` both get 4.
4. `e = a * b`, so `a` gets `4 x -2 = -8` and `b` gets `4 x 3 = 12`.

Check them with a nudge. For each input, raise only that one by 0.001 and see how much `L` moves:

```python run
def L(a, b, c, f):
    return (a * b + c) * f

start = {"a": 3, "b": -2, "c": 7, "f": 4}
for name in start:
    nudged = start | {name: start[name] + 0.001}
    slope = (L(**nudged) - L(**start)) / 0.001
    print(name, round(slope, 3))
```

These are the gradients from the list above.

**Try it:** set `f` to 0. The gradients of `a`, `b` and `c` become 0, because everything they do is multiplied by `f` afterwards. `f` itself still has a gradient.

## Add, do not replace

If a value is used twice, it gets a gradient from each use, and the two are added.

Take `y = x * x + x` with `x = 3`. The product sends back 3 twice and the sum sends back 1. To see the three parts, treat the three uses of `x` as separate inputs:

```python run
def y(first, second, third):
    return first * second + third

h = 0.001
one_by_one = [
    (y(3 + h, 3, 3) - y(3, 3, 3)) / h,
    (y(3, 3 + h, 3) - y(3, 3, 3)) / h,
    (y(3, 3, 3 + h) - y(3, 3, 3)) / h,
]
together = (y(3 + h, 3 + h, 3 + h) - y(3, 3, 3)) / h

print([round(slope, 2) for slope in one_by_one])
print("together:", round(together, 2))
```

The parts are 3, 3 and 1, and together they make 7. The formula `2x + 1` gives 7 as well.

```check
f = (a + b) * a, with a = 2 and b = 3. What is the gradient of a?
- [ ] 2, because it passes through the sum to a
- [ ] 5, the value of the other input
- [x] 7, both paths together
- [ ] 10, both paths multiplied
> Through the product directly, a gets the other input: 5. The sum gets a gradient of 2 and passes it on unchanged, so a gets 2 more. 5 + 2 = 7. Multiplying is for steps along one path; separate paths are added.
```

## Go in the right order

A node can pass its gradient back only when it has received all of it. So visit each node after everything that uses it.

To get this order, list the inputs of a node before the node itself, then read the list from the end. Sorting a graph this way is called a **topological sort**:

```python run
graph = {"y": ["product", "x"], "product": ["x", "x"], "x": []}

def in_order(node, seen, result):
    if node not in seen:
        seen.add(node)
        for source in graph[node]:
            in_order(source, seen, result)
        result.append(node)      # after all its inputs
    return result

order = in_order("y", set(), [])
print("forward: ", order)
print("backward:", order[::-1])
```

This is the graph of `x * x + x`, with names in place of nodes. `seen` makes sure that `x` is listed only once, although three arrows lead to it. In the backward order, `x` comes last, when both `product` and `y` have sent their share.

**Try it:** put the graph of the worked example in: `L` is made from `d` and `f`, `d` from `e` and `c`, and `e` from `a` and `b`. Each input needs an empty list. Then start from `"L"`.

The backward pass sets the gradient of the output to 1 and runs through this order from the end, applying one rule per node.

```check
An engine handles y = x * x + x correctly in the forward pass, but at x = 3 it gives x a gradient of 3 instead of 7. Which bug fits best?
- [ ] The output's gradient was started at 0
- [ ] The nodes are visited from the inputs to the output
- [x] The gradients are replaced instead of added
- [ ] The times rule uses the same input instead of the other one
> The product runs last and sends 3 twice. If each write replaces the one before, only a single 3 remains. The wrong order would give 1, because the product would pass on its gradient before it had any. In x * x, both inputs are the same value.
```

## Common mistakes

- **Writing `grad = ...` where the engine needs `grad += ...`.** It works until a value is used twice, and then it is wrong without any error.
- **Starting the output's gradient at 0.** Everything behind it is then 0 too.
- **Trusting a new backward rule without a check.** Nudge the input and compare the slope, as in the example.

# Objectives

- compute every gradient in a small graph by hand
- explain why gradients from several uses are added
- put the nodes of a graph in an order that is safe for the backward pass

# Exercise

The starter holds the `Value` class and the `in_order` function from the lessons. Write the method `backward`. Called on the output, it fills in `grad` for every node behind it: set the gradient of the output to 1, visit the nodes in a safe order, and apply the rule for `"+"`, `"*"` or `"relu"` to each. All gradients are 0 before the call.

The checks use `gradients`, which is already complete. It turns numbers into nodes, runs a formula on them, calls your `backward` and returns the gradients of the inputs.

```python starter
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

    def relu(self):
        return Value(max(0, self.data), (self,), "relu")

    def backward(self):
        ...  # your code


def in_order(node, seen=None, result=None):
    seen = set() if seen is None else seen
    result = [] if result is None else result
    if node not in seen:
        seen.add(node)
        for source in node.inputs:
            in_order(source, seen, result)
        result.append(node)
    return result


def gradients(formula, *numbers):
    nodes = [Value(number) for number in numbers]
    formula(*nodes).backward()
    return [node.grad for node in nodes]
```

```python solution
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

    def relu(self):
        return Value(max(0, self.data), (self,), "relu")

    def backward(self):
        self.grad = 1.0
        for node in reversed(in_order(self)):
            match node.op, node.inputs:
                case "+", (a, b):
                    a.grad += node.grad
                    b.grad += node.grad
                case "*", (a, b):
                    a.grad += node.grad * b.data
                    b.grad += node.grad * a.data
                case "relu", (a,):
                    a.grad += node.grad if a.data > 0 else 0


def in_order(node, seen=None, result=None):
    seen = set() if seen is None else seen
    result = [] if result is None else result
    if node not in seen:
        seen.add(node)
        for source in node.inputs:
            in_order(source, seen, result)
        result.append(node)
    return result


def gradients(formula, *numbers):
    nodes = [Value(number) for number in numbers]
    formula(*nodes).backward()
    return [node.grad for node in nodes]
```

```python checks
gradients(lambda a, b: a * b, 5, 2)  # => [2, 5]
gradients(lambda a, b, c, f: (a * b + c) * f, 3, -2, 7, 4)  # => [-8, 12, 4, 1]
gradients(lambda x: x * x + x, 3)  # => [7]
gradients(lambda a, b: (a + b).relu() * b, 1, 2)  # => [2, 5]
gradients(lambda a, b: (a + b).relu() + b, -5, 2)  # => [0, 1]
gradients(lambda a: (lambda square: square * square + square)(a * a), 2)  # => [36]
```

# Hints

- Set `self.grad = 1.0`, then loop over `reversed(in_order(self))`. Input nodes have no `op`, so there is nothing to pass back from them.
- For `"+"`, both inputs receive `node.grad`. For `"*"`, each receives `node.grad` times the `data` of the other input. For `"relu"`, the one input receives `node.grad` if its `data` is above 0.
- If only the checks that use a value twice fail, look at how you store the result. It must be `+=`, not `=`. The last check also fails if a node passes its gradient on before it has received all of it.

# Learn more

- video | [Building micrograd](https://www.youtube.com/watch?v=VMj-3S1tku0&t=4948s) | Andrej Karpathy | From 1:22:28: the bug of a value used in two places, and the fix.
- read | [Autograd mechanics](https://docs.pytorch.org/docs/stable/notes/autograd.html) | PyTorch documentation | How PyTorch records operations and runs them backward.
