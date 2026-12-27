---
title: Layers and activations
minutes: 12
keywords: dense layer linear layer ReLU GELU sigmoid hidden layer parameters XOR
---

Some patterns cannot be captured by adding up inputs with weights. Take a rule as simple as "exactly one of these two switches is on". No weighted sum can express it. Two small layers with a bend between them can, and that bend is what makes neural networks useful.

## A dense layer

A **dense layer** computes `y = activation(x @ W + b)`:

- The matrix `W` holds the **weights** and mixes the inputs.
- The vector `b` holds the **biases** and shifts each result up or down.
- The **activation** bends the result.

Here is a layer with 2 inputs and 2 outputs:

```python run
import numpy as np

x = np.array([1, 2])
W = np.array([[1, -1],
              [1, -1]])
b = np.array([0.5, 0])

before = x @ W + b
after = np.maximum(0, before)   # the activation: nothing below 0

before, after
```

Check the first output by hand: 1 x 1 + 2 x 1 + 0.5 = 3.5. The second one is -3, and the activation `max(0, x)` turns it into 0.

**Try it:** set `x` to `[-1, -2]`. Now the first output is cut off and the second one gets through.

Each column of `W` belongs to one output, also called a **unit** or neuron.

## Why the bend is needed

Without an activation, stacking layers is pointless. Two linear layers are the same as one layer whose matrix is `A @ B`:

```python run
rng = np.random.default_rng(0)
A, B = rng.normal(size=(2, 4)), rng.normal(size=(4, 3))
x = rng.normal(size=(1, 2))

two_layers = (x @ A) @ B
one_layer = x @ (A @ B)
with_a_bend = np.maximum(0, x @ A) @ B

two_layers, one_layer, with_a_bend
```

The first two are equal for any numbers. Ten linear layers in a row can do no more than one. Only the third is something new.

With a bend, two layers solve the switch problem. Let `a` and `b` be 0 or 1:

- Hidden unit 1: `h1 = max(0, a + b)`
- Hidden unit 2: `h2 = max(0, a + b - 1)`
- Output: `h1 - 2 * h2`

| a | b | h1 | h2 | Output |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 1 | 0 | 1 | 0 | 1 |
| 0 | 1 | 1 | 0 | 1 |
| 1 | 1 | 2 | 1 | 0 |

Here is the same network in NumPy, for all four cases at once:

```python run
x = np.array([[0, 0], [1, 0], [0, 1], [1, 1]])
W1, b1 = np.array([[1, 1], [1, 1]]), np.array([0, -1])
W2 = np.array([[1], [-2]])

hidden = np.maximum(0, x @ W1 + b1)
x, hidden, hidden @ W2
```

We chose these weights by hand. Training finds such weights on its own, and you will watch it do so in the next lesson.

This one learns the switch problem from 16 examples. Then take the bend away.

```widget
neural-network
```

```check
You remove np.maximum from the network above and train it again from the start. Can it still learn the switch rule?
- [ ] Yes, because it still has two layers of weights
- [ ] Yes, but it needs many more training steps
- [x] No, because it can now compute only a weighted sum plus a constant
- [ ] No, because without it the outputs would be negative
> Two linear layers collapse into one, and no single linear layer can give 0, 1, 1, 0. More training does not help, because no setting of the weights works.
```

Without `np.maximum`, our own weights give 2, 1, 1, 0. To see how close a single linear layer can get, let NumPy find its best weights, with a column of ones for the constant:

```python run
inputs = np.column_stack([x, np.ones(4)])
target = np.array([0, 1, 1, 0])
best = np.linalg.lstsq(inputs, target)[0]

target, inputs @ best
```

It answers 0.5 every time. That is the smallest squared error it can reach, and it says nothing about the switches.

## Which activation?

| Activation | Formula | Where you meet it |
|---|---|---|
| **ReLU** | `max(0, x)` | the simple default for hidden layers |
| **GELU** | close to ReLU, but smooth around 0 | transformers such as BERT and GPT-2 |
| **Sigmoid** | `1 / (1 + exp(-x))`, from 0 to 1 | an output that is one probability |
| **Softmax** | `exp` of each score, divided by the total | an output that picks one class |
| none | `x` | an output that can be any number |

The choice for the last layer follows from the task. In the hidden layers, ReLU or GELU rarely goes far wrong.

## Counting parameters

The layer above has 4 weights and 2 biases. In general, a dense layer with `n` inputs and `m` outputs has `n * m + m` parameters. From 768 to 3,072, that is already about 2.4 million.

```check
Your model predicts tomorrow's temperature in °C. After training, it never predicts anything below 0, even in winter. What is the likely cause?
- [ ] The hidden layers use ReLU, which removes negative numbers
- [x] The last layer uses ReLU, so its output cannot be negative
- [ ] The biases were left out of the hidden layers
- [ ] The weights started at small random values
> ReLU on the last layer cuts off everything below 0. In hidden layers it is harmless here, because the next layer can multiply by a negative weight. Remove the activation from the last layer.
```

## Common mistakes

- **An activation on the last layer that does not fit the task.** ReLU there blocks negative numbers, and sigmoid blocks everything outside 0 to 1.
- **Starting all weights at the same value.** Every unit in a layer then gets the same update and learns the same thing. This is why weights start at small random values.
- **Using a network when a simple model would do.** With a few hundred rows in a table, try a linear model or decision trees first.

# Objectives

- compute the output of a small dense layer by hand
- explain why a network without activations is only a linear model
- choose an activation for the last layer from the task

# Exercise

Write `dense(x, W, b)` for one input vector. It returns the list `relu(x @ W + b)`. `W` has one row per input and one column per output, so `W[i][j]` connects input `i` to output `j`. `b` has one entry per output. The last check stacks two of your layers into the switch network from the lesson.

```python starter
def dense(x, W, b):
    # One output for each entry of b
    ...
```

```python solution
from math import sumprod


def dense(x, W, b):
    return [max(0, sumprod(x, weights) + bias) for weights, bias in zip(zip(*W), b)]
```

```python checks
dense([1, 2], [[1, 3], [2, 4]], [0, 0])  # => [5, 11]
dense([1, 2], [[1, -1], [1, -1]], [0.5, 0])  # => [3.5, 0]
dense([2], [[1, 2, 3]], [0, 0, -10])  # => [2, 4, 0]
[dense(dense(x, [[1, 1], [1, 1]], [0, -1]), [[1], [-2]], [0]) for x in ([0, 0], [1, 0], [0, 1], [1, 1])]  # => [[0], [1], [1], [0]]
```

# Hints

- Work out one output at a time. How many outputs are there?
- Output `j` needs column `j` of `W`, not row `j`. `zip(*W)` gives you the columns.
- For each column, multiply it with `x` position by position, add up the results and add the bias. Apply `max(0, ...)` once per output, after the sum is complete.

# Learn more

- video | [But what is a neural network?](https://www.youtube.com/watch?v=aircAruvnKk) | 3Blue1Brown | The whole video is worth it. Counting weights and biases starts at 11:34.
- read | [Neural networks, part 1](https://cs231n.github.io/neural-networks-1/) | Stanford CS231n | Layers, activation functions and how to size a network.
