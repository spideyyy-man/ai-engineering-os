---
title: Keeping training stable
minutes: 10
---

Deep networks multiply many derivatives together, so gradients can vanish or explode.

- **Residual connections** (`x + f(x)`) give gradients a direct path back.
- **Normalisation** keeps activations in a sensible range.
- **Gradient clipping** scales a gradient down when its length passes a limit.
- **Learning-rate warm-up** starts with small steps while statistics are still noisy.

When the loss turns into `NaN`, lower the learning rate first, then check the data for bad values.

## Worked example

Suppose each of 50 layers multiplies the gradient by 0.9. Then `0.9^50` is about 0.005, so the first layer hardly learns. If each multiplies by 1.1 instead, the gradient grows about 117 times.

With a residual connection the derivative of `x + f(x)` is `1 + f'(x)`. Even when `f'(x)` is close to 0, the gradient still passes through.

Clipping example: the gradient `[3, 4]` has length 5. With a limit of 1 it becomes `[0.6, 0.8]`, which has the same direction and length 1.

## Common mistakes

- Clipping each number on its own when you meant to clip by length. That changes the direction of the step.
- Hiding a problem with clipping. If almost every step is clipped, the learning rate is probably too high.

## What the research shows

Before residual connections, adding layers often made a network harder to train. He et al. (2015) trained networks of up to **152 layers** with them and won that year's ImageNet classification contest.

# Exercise

Write `clip(gradient, maxNorm)`. If the length of the gradient is more than `maxNorm`, scale it down to exactly that length and keep its direction. Otherwise return it unchanged.

```js starter
function clip(gradient, maxNorm) {
  return gradient;
}
```

```js solution
function clip(gradient, maxNorm) {
  const norm = Math.hypot(...gradient);
  return norm > maxNorm ? gradient.map((g) => (g * maxNorm) / norm) : gradient;
}
```

```js checks
clip([3, 4], 1) // => [0.6,0.8]
clip([3, 4], 10) // => [3,4]
clip([0, 0], 1) // => [0,0]
clip([-6, 8], 5) // => [-3,4]
```

# Learn more

- video | [Building makemore Part 3: Activations & Gradients, BatchNorm](https://www.youtube.com/watch?v=P6sfmUTpUmc&t=259s) | Andrej Karpathy | From 4:19: fixing the starting loss, saturated units and the scale of the weights.
- read | [Deep Residual Learning for Image Recognition](https://arxiv.org/abs/1512.03385) | He et al., 2015 | The paper that introduced residual networks.
