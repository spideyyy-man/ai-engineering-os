---
title: Keeping training stable
minutes: 12
keywords: vanishing exploding gradients residual skip connection layer norm batch norm gradient clipping warmup NaN
---

You add more layers to a network that works, and it gets worse. Or training runs well for an hour and then the loss becomes `NaN` (not a number). Both problems usually have the same source: numbers that shrink or grow a little at every layer.

## Vanishing and exploding gradients

The backward pass multiplies one derivative per layer. Suppose each of 50 layers multiplies the gradient by the same number:

```python run
import numpy as np

for factor in [0.9, 1.0, 1.1]:
    print(f"{factor} per layer: {factor ** 50:.3f} after 50 layers")
```

At 0.9, the first layer gets almost nothing and hardly learns. This is a **vanishing gradient**. At 1.1, the gradient grows about 117 times. This is an **exploding gradient**. The difference between 0.9 and 1.1 looks small, but depth magnifies it.

**Try it:** use 0.99 and 1.01. How close to 1 must the factor be before 50 layers do no harm?

## Four tools

**Residual connections** compute `x + f(x)` instead of `f(x)`. The derivative is `1 + f'(x)`. Even when `f'(x)` is close to 0, the gradient still passes through.

Here a gradient goes back through 20 random layers, and we note its length at each one. The first cell is the layer next to the loss:

```python run
rng = np.random.default_rng(0)
residual = False

layers = [rng.normal(size=(16, 16)) / 10 for _ in range(20)]
gradient = np.ones(16) / 4          # length 1 at the last layer
lengths = []
for W in layers:
    back = W @ gradient             # through the layer
    gradient = gradient + back if residual else back
    lengths.append(np.linalg.norm(gradient))

print(f"length at the first layer: {lengths[-1]:.2g}")
np.array(lengths).reshape(2, 10)
```

**Try it:** set `residual = True`. The same layers now let the gradient through to the first one. It even grows a little on the way, which is one reason why residual connections are used together with the next tool.

**Normalisation** brings the numbers inside the network back to a similar scale. Layer normalisation takes the numbers of one token, subtracts their mean and divides by their standard deviation:

```python run
def layer_norm(x):
    return (x - x.mean()) / x.std()

small = np.array([2, 4, 6])
layer_norm(small), layer_norm(100 * small), layer_norm(small + 50)
```

All three come out the same, about `[-1.22, 0, 1.22]`. The layer after it always gets numbers of a familiar size. Two learned numbers for each place in the list can then scale and shift the result.

**Gradient clipping** scales a gradient down when its length passes a limit. The gradient `[3, 4]` has length 5. With a limit of 1 it becomes `[0.6, 0.8]`: same direction, length 1.

**Learning-rate warm-up** starts with very small steps and raises the rate over the first few hundred or thousand steps. At the start the weights are random and Adam's running averages are based on few examples, so large steps are risky.

```check
The gradient is [30, 40] and you clip it by length with a limit of 5. What do you get?
- [ ] [5, 5]
- [x] [3, 4]
- [ ] [0.6, 0.8]
- [ ] [25, 35]
> The length is 50, so everything is divided by 10. [5, 5] comes from limiting each number on its own, which turns the step in a new direction: the second weight should move more than the first.
```

The difference is larger when one number stands out. The second result limits each number on its own:

```python run
gradient = np.array([1.0, 40.0])

by_length = gradient / np.linalg.norm(gradient)
each_number = np.clip(gradient, -1, 1)
gradient, by_length, each_number
```

The gradient says: move the second weight, and leave the first almost alone. Clipping by length keeps that message. Clipping each number moves both weights equally.

## From symptom to first action

| You see | Try first |
|---|---|
| loss becomes `NaN` or infinite | a lower learning rate, then look for bad values in the data |
| loss jumps up now and then | gradient clipping, warm-up |
| first layers hardly change | residual connections, normalisation |
| loss stays flat from the start | check that labels match inputs and that gradients are not 0 |

In PyTorch, clipping goes after `loss.backward()`, when the gradients exist, and before `optimizer.step()`, which uses them:

```python
loss.backward()
length = torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
optimizer.step()
```

The function returns the length before clipping. Log it: a sudden rise is an early warning.

> [!TIP]
> Before a long run, train on one single small batch. The loss should fall close to 0, because the model can memorise a few examples. If it does not, there is a bug, and more data or time will not fix it.

```check
Your log shows that 95% of the steps are clipped. What does this suggest?
- [ ] Clipping works well and protects the training
- [ ] The limit should be lowered, to be safer
- [ ] The model is too small for the data
- [x] The limit is too low, or something else makes the gradients too large
> Clipping is meant for rare spikes. If nearly every step is clipped, the limit sets the size of your steps and hides the real problem. Look at typical gradient lengths, the learning rate and the data.
```

## What the research shows

He et al. (2015) found that a plain network with 56 layers had a higher error than one with 20 layers, even on its training data. So this was not overfitting. The deeper network was harder to train. With residual connections, they trained networks of up to **152 layers** on ImageNet, and a combination of such networks won that year's classification contest. Transformers use the same trick around every block.

## Common mistakes

- **Clipping each number on its own when you meant to clip by length.** That changes the direction of the step.
- **Fixing everything at once.** Change one thing, compare the curves, then change the next.
- **Reaching for these tools too early.** A network with two or three layers usually trains well without them.

# Objectives

- estimate how a small factor per layer changes a gradient over many layers
- clip a gradient by length by hand
- choose a first action from the way a loss curve goes wrong

# Exercise

Write `clip(gradient, max_norm)` for a gradient given as a list of numbers. If the length of the gradient (the square root of the sum of squares) is more than `max_norm`, return a list scaled down to exactly that length, with the same direction. Otherwise return the same numbers. A gradient of zeros must stay zeros. Do not round, and do not change the list you were given.

```python starter
import math


def clip(gradient, max_norm):
    return gradient
```

```python solution
import math


def clip(gradient, max_norm):
    norm = math.hypot(*gradient)
    if norm <= max_norm:
        return gradient
    return [g * max_norm / norm for g in gradient]
```

```python checks
clip([3, 4], 1)  # => [0.6, 0.8]
clip([3, 4], 10)  # => [3, 4]
clip([0, 0], 1)  # => [0, 0]
clip([-6, 8], 5)  # => [-3, 4]
(lambda gradient: (clip(gradient, 5), gradient))([30, 40])  # => ([3, 4], [30, 40])
```

# Hints

- Compute the length once, for the whole list. `math.hypot(*gradient)` does this for any number of entries.
- To give a vector a new length without turning it, multiply every number by the same factor.
- The factor is the wanted length divided by the current length. Use it only when the current length is above the limit. That also avoids a `ZeroDivisionError` for a gradient of zeros.

# Learn more

- video | [Building makemore Part 3: Activations & Gradients, BatchNorm](https://www.youtube.com/watch?v=P6sfmUTpUmc&t=259s) | Andrej Karpathy | From 4:19: fixing the starting loss, saturated units and the scale of the weights.
- read | [Deep Residual Learning for Image Recognition](https://arxiv.org/abs/1512.03385) | He et al., 2015 | The paper that introduced residual networks.
