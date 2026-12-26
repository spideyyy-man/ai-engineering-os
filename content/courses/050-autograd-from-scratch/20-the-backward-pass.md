---
title: The backward pass
minutes: 14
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

Check one: raise `a` to 3.001. Then `e = -6.002`, `d = 0.998` and `L = 3.992`. The output fell by 0.008 for a rise of 0.001, which is a slope of -8.

## Add, do not replace

If a value is used twice, it gets a gradient from each use, and the two are added.

Take `y = x * x + x` with `x = 3`. The product sends back 3 twice and the sum sends back 1, so the gradient is `3 + 3 + 1 = 7`. The formula `2x + 1` gives 7 as well.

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

```python
def in_order(node, seen=None, result=None):
    seen = set() if seen is None else seen
    result = [] if result is None else result
    if node not in seen:
        seen.add(node)
        for source in node.inputs:
            in_order(source, seen, result)
        result.append(node)      # after all its inputs
    return result
```

`seen` makes sure that a node used twice is listed only once. The backward pass then sets the gradient of the output to 1 and runs through `reversed(in_order(output))`, applying one rule per node.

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

`nodes` lists a graph in forward order: every node comes after its inputs, and the last node is the output. Each node has a `value`. Calculated nodes also have an `op` (`"+"` or `"*"`) and the positions `a` and `b` of their inputs in the list. `a` and `b` can be the same position. Write `backward(nodes)`, which returns a list with the gradient of every node, in the same order.

```js starter
function backward(nodes) {
  const grads = nodes.map(() => 0);
  grads[grads.length - 1] = 1;
  for (let i = nodes.length - 1; i >= 0; i--) {
    const { op, a, b } = nodes[i];
    // Pass grads[i] back to a and b
  }
  return grads;
}
```

```js solution
function backward(nodes) {
  const grads = nodes.map(() => 0);
  grads[grads.length - 1] = 1;
  for (let i = nodes.length - 1; i >= 0; i--) {
    const { op, a, b } = nodes[i];
    if (!op) continue;
    grads[a] += grads[i] * (op === "+" ? 1 : nodes[b].value);
    grads[b] += grads[i] * (op === "+" ? 1 : nodes[a].value);
  }
  return grads;
}
```

```js checks
backward([{ value: 5 }, { value: 2 }, { value: 10, op: "*", a: 0, b: 1 }]) // => [2,5,1]
backward([{ value: 3 }, { value: -2 }, { value: 7 }, { value: 4 }, { value: -6, op: "*", a: 0, b: 1 }, { value: 1, op: "+", a: 4, b: 2 }, { value: 4, op: "*", a: 5, b: 3 }]) // => [-8,12,4,1,4,4,1]
backward([{ value: 3 }, { value: 9, op: "*", a: 0, b: 0 }, { value: 12, op: "+", a: 1, b: 0 }]) // => [7,1,1]
```

# Hints

- The loop already runs in the right order. Input nodes have no `op`, so there is nothing to pass back from them.
- For `"+"`, both inputs receive `grads[i]`. For `"*"`, each receives `grads[i]` times the value of the other input.
- If only the last check fails, look at how you store the result. Position 0 receives three gradients there.

# Learn more

- video | [Building micrograd](https://www.youtube.com/watch?v=VMj-3S1tku0&t=4948s) | Andrej Karpathy | From 1:22:28: the bug of a value used in two places, and the fix.
- read | [Autograd mechanics](https://docs.pytorch.org/docs/stable/notes/autograd.html) | PyTorch documentation | How PyTorch records operations and runs them backward.
