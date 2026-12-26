---
title: Layers and activations
minutes: 8
---

A dense layer computes `y = activation(x @ W + b)`. The matrix mixes the inputs and the **activation** bends the result.

Without the activation, stacking layers is pointless: two linear layers in a row equal one linear layer. **ReLU** (`max(0, x)`) is the simple default. **GELU** is a smoother version used in many transformers.

## Worked example

A layer has 2 inputs and 2 outputs, with `x = [1, 2]`, `W = [[1, -1], [1, -1]]` and `b = [0.5, 0]`:

- Output 1: 1 x 1 + 2 x 1 + 0.5 = 3.5.
- Output 2: 1 x (-1) + 2 x (-1) + 0 = -3.
- After ReLU: `[3.5, 0]`.

The layer has 4 weights and 2 biases. In general, a dense layer with `n` inputs and `m` outputs has `n * m + m` parameters. From 768 to 3,072 that is already about 2.4 million.

## Common mistakes

- Putting ReLU on the last layer of a model that must predict negative numbers. It can never output one.
- Starting all weights at the same value. Every unit then learns the same thing, which is why weights start at small random values.

# Exercise

Write `dense(x, W, b)` for one input vector. It returns `relu(x @ W + b)`. `W` has one row per input and one column per output.

```js starter
function dense(x, W, b) {
  // One output for each entry of b
}
```

```js solution
function dense(x, W, b) {
  return b.map((bias, j) => Math.max(0, x.reduce((sum, value, i) => sum + value * W[i][j], bias)));
}
```

```js checks
dense([1, 2], [[1, 0], [0, 1]], [0, 0]) // => [1,2]
dense([1, 2], [[1, -1], [1, -1]], [0.5, 0]) // => [3.5,0]
dense([2], [[1, 2, 3]], [0, 0, -10]) // => [2,4,0]
```

# Learn more

- video | [But what is a neural network?](https://www.youtube.com/watch?v=aircAruvnKk) | 3Blue1Brown | The whole video is worth it. Counting weights and biases starts at 11:34.
- read | [Neural networks, part 1](https://cs231n.github.io/neural-networks-1/) | Stanford CS231n | Layers, activation functions and how to size a network.
