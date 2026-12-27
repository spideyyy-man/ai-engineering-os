---
title: Gradient descent
minutes: 10
keywords: learning rate mini-batch SGD Adam AdamW optimizer epoch convergence
---

You have a loss, and a model with a million weights. Trying values at random would never find a good combination. **Gradient descent** finds one by taking many small steps downhill.

Imagine standing on a hill in thick fog. You cannot see the valley, but you can feel the slope under your feet. Step downhill, feel again, and repeat.

## The update rule

The **gradient** says how the loss changes as each weight changes. It points uphill, so we step the other way:

```python
w = w - learning_rate * gradient
```

The **learning rate** sets how far each step goes. It is usually the first setting to tune.

## Worked example

Minimise `loss = (w - 3) ** 2`. Its gradient is `2 * (w - 3)`, and the lowest point is at `w = 3`. Start at `w = 0` with a learning rate of 0.1. The first gradient is `2 * (0 - 3) = -6`, so `w` becomes `0 - 0.1 * -6 = 0.6`. Python can do the rest:

```python run
learning_rate = 0.1
w = 0.0
for step in range(1, 11):
    gradient = 2 * (w - 3)
    w = w - learning_rate * gradient
    print(f"step {step:2}  gradient {gradient:6.2f}  w {w:.3f}")
```

Each step covers a fifth of the remaining distance to 3. The steps get shorter on their own, because the slope gets flatter near the bottom.

**Try it:** change only the learning rate, and compare with this table:

| Learning rate | `w` after 10 steps | What happens |
|---|---|---|
| 0.01 | 0.55 | too slow |
| 0.1 | 2.68 | on its way |
| 0.5 | 3 | lands there in one step, by luck of this simple curve |
| 1.1 | -15.6 | jumps over 3, further away each time |

```check
In the example, w starts at 0 and the learning rate is 1. The gradient is 2 * (w - 3). What happens?
- [ ] w reaches 3 in one step and stays there
- [x] w jumps between 0 and 6 and never settles
- [ ] w grows without limit
- [ ] w moves slowly towards 3
> The first gradient is -6, so w becomes 6. There the gradient is 6, so w goes back to 0. The step is always exactly twice as long as it should be. Above 1, the jumps would grow.
```

```widget
gradient-descent
```

## Mini-batches

Working out the gradient on all the data for each step is slow. In practice we estimate it on a small random sample, a **mini-batch** of perhaps 32 or 256 examples. The estimate is noisy but far cheaper, so you can take many more steps in the same time.

One pass over all the data is called an **epoch**. With 10,000 examples and a batch size of 100, an epoch has 100 steps.

Here a line learns from 200 noisy points of `y = 2 * x + 1`, with 20 of them in each step:

```python run
import numpy as np

rng = np.random.default_rng(0)
x = rng.uniform(-1, 1, size=200)
noise = rng.normal(0, 0.3, size=200)
y = 2 * x + 1 + noise

batch = 20
w, b, losses = 0.0, 0.0, []
for epoch in range(5):
    order = rng.permutation(200)          # a new order each time
    for start in range(0, 200, batch):
        pick = order[start : start + batch]
        error = w * x[pick] + b - y[pick]
        losses.append((error ** 2).mean())
        w -= 0.1 * (2 * error * x[pick]).mean()
        b -= 0.1 * (2 * error).mean()
    print(f"epoch {epoch + 1}: w {w:.3g}  b {b:.3g}  loss {losses[-1]:.3g}")

np.array(losses).reshape(5, -1)           # one row per epoch
```

The cells show the loss of every batch. It falls quickly in the first row, then stays low but uneven, because each batch holds different points.

**Try it:** set `batch` to 200, all the data at once. There is only one step per epoch now, and after 5 epochs the line is still far off.

## What people use in practice

Most neural networks are trained with **Adam** or its variant AdamW. They keep a running average of past gradients, which smooths out the noise, and adapt the step size for each weight. The idea is still the same: step against the gradient. You still choose a learning rate.

Read the loss curve to choose it:

- **It explodes or becomes `NaN`:** divide the learning rate by 10.
- **It falls very slowly and smoothly:** multiply it by 3.
- **It falls, then stays flat but noisy:** lower the learning rate for the last part of training. Most training runs do this with a schedule.

```check
You train with mini-batches. The loss of batch 501 is higher than that of batch 500. What should you do?
- [ ] Stop, because the model has started to overfit
- [ ] Undo the last step and halve the learning rate
- [x] Nothing yet; look at the average over many batches
- [ ] Use the same examples in every batch from now on
> The two batches hold different examples, and one can simply be harder. A single comparison says almost nothing. A rising average would be a reason to act.
```

## Common mistakes

- **Changing the batch size and nothing else.** A larger batch gives a less noisy gradient and fewer steps per epoch, so the best learning rate usually changes too.
- **Feeding inputs of very different sizes.** If one column is around 0.01 and another around 100,000, no single learning rate suits both. Write `rng.uniform(-10, 10, size=200)` in the block above, and the learning rate that worked before now makes the loss explode. Scale the inputs first.
- **Expecting the best possible weights.** Networks have many low points. In practice, a good one is enough.

# Objectives

- compute a few steps of gradient descent by hand
- tell from a loss curve whether the learning rate is too high or too low
- work out how many steps an epoch has for a given batch size

# Exercise

Write `fit(xs, ys, learning_rate, steps)`. It fits `y = w * x` by gradient descent on the mean squared error, starting from `w = 0`. Use all the data in every step. The gradient is the mean of `2 * (w * x - y) * x` over all pairs. Return `w` after `steps` updates, without rounding.

```python starter
def fit(xs, ys, learning_rate, steps):
    w = 0.0
    # Repeat: work out the gradient, then step the other way
    return w
```

```python solution
def fit(xs, ys, learning_rate, steps):
    w = 0.0
    for _ in range(steps):
        gradient = sum(2 * (w * x - y) * x for x, y in zip(xs, ys)) / len(xs)
        w -= learning_rate * gradient
    return w
```

```python checks
fit([1], [1], 0.25, 1)  # => 0.5
fit([1], [1], 0.25, 2)  # => 0.75
fit([1, 3], [1, 3], 0.05, 1)  # => 0.5
round(fit([1, 2, 3], [2, 4, 6], 0.05, 200), 3)  # => 2
abs(fit([1, 2, 3], [2, 4, 6], 0.5, 50)) > 1000  # => True
```

# Hints

- Loop over the steps with `for _ in range(steps)`. Inside each step, go through all pairs with `zip(xs, ys)`.
- Work out the whole gradient before you change `w`. If you change `w` after each pair, you take several steps instead of one.
- Divide the sum by the number of examples, then subtract the learning rate times the result from `w`. The third check fails if you forget to divide.

# Learn more

- video | [Gradient descent, how neural networks learn](https://www.youtube.com/watch?v=IHZwWFHWa-w&t=415s) | 3Blue1Brown | From 6:55: gradient descent, shown visually.
- read | [Linear regression: Gradient descent](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent) | Google Machine Learning Crash Course | A worked example, step by step.
