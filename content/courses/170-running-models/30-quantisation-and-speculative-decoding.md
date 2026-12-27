---
title: Quantisation and speculative decoding
minutes: 11
keywords: quantization 4-bit int8 GPTQ draft model faster
---

The model you want may be too large for your GPU, or it may write too slowly. Two ideas help without training it again: one makes it smaller, and the other makes it write faster.

**Quantisation** stores numbers with fewer bits. Divide each weight by a **scale**, round to a whole number, and keep the scale to undo it later. The model gets smaller, and often faster, because less data moves through memory.

**Speculative decoding** uses a small, fast model to guess the next few tokens. The large model checks all the guesses in one step, keeps those it accepts, and replaces the first wrong one. If all are right, it adds one more token of its own. With the right method the output follows exactly the large model's own probabilities: you gain speed, not a different answer.

## Worked example: quantisation

Store `[-1.0, 0.2, 0.6]` in 4 bits, using whole numbers from -7 to 7:

- The largest value is 1.0, so the scale is `1.0 / 7`, about 0.143.
- Dividing gives -7, 1.4 and 4.2. Rounding gives **-7, 1 and 4**.
- Restored: -1.0, 0.143 and 0.571. The largest error is about 0.06.

Now do it to a whole matrix of random weights:

```python run
import numpy as np

rng = np.random.default_rng(0)
weights = rng.normal(size=(8, 8)) * 0.1
# weights[0, 0] = 3.0      # one very large weight

def restore(weights, bits):
    top = 2 ** (bits - 1) - 1
    scale = abs(weights).max() / top
    return np.round(weights / scale) * scale

for bits in (8, 4, 3, 2):
    error = abs(restore(weights, bits) - weights)[1:].mean()
    print(f"{bits} bits: average error {error:.4f}")
weights, restore(weights, 4), restore(weights, 2)
```

At 4 bits the pattern survives. At 2 bits only three values are left, and most weights became 0. Now remove the first `#` to add one very large weight. It raises the scale, and at 4 bits nearly all the small weights are gone.

```check
A group of weights is stored in the same 4-bit way. Its largest value is 7.0, and another weight is 0.4. What does 0.4 become after restoring?
- [ ] 0.4
- [x] 0
- [ ] 1.0
- [ ] 0.057
> The scale is 7.0 / 7 = 1. So 0.4 / 1 rounds to 0, and the weight is lost. The answer 0.057 is 0.4 / 7, which divides by the number of levels and forgets the scale.
```

That is why real methods often use a separate scale for each small group of weights: a large value then spoils only its own group.

```widget
quantisation
```

## Worked example: speculation

The small model guesses 4 tokens. The large model agrees with the first 3 and corrects the fourth. One step of the large model produced **4 tokens instead of 1**. If the first guess is already wrong, you still get 1 token, but the guessing was wasted.

```check
The small model guesses 5 tokens. The large model accepts the first and rejects the second. How many tokens does this step add to the answer?
- [ ] 1
- [ ] 4
- [x] 2
- [ ] 5
> One accepted guess plus the large model's replacement for the second. Guesses 3 to 5 are dropped, because they continued from a wrong token.
```

How often guesses are accepted decides the gain. Here random numbers stand for both models:

```python run
def tokens_per_step(chance, guesses, steps=100_000):
    accepted = rng.random((steps, guesses)) < chance
    in_a_row = np.cumprod(accepted, axis=1).sum(axis=1)   # up to the first miss
    return (in_a_row + 1).mean()    # plus one token from the large model

chances, guesses = (0.5, 0.8, 0.9), (1, 2, 4, 8)
np.array([[tokens_per_step(c, g) for g in guesses] for c in chances]).round(1)
```

Rows are the chances 50%, 80% and 90%, and columns are 1, 2, 4 and 8 guesses. With 4 guesses you get 1.9, 3.4 and 4.1 tokens per step of the large model. At 50%, going from 4 to 8 guesses adds almost nothing, because a wrong one nearly always comes first. Add a chance of 0.3 for text that is hard to predict.

The real speed-up is smaller, because the small model also takes time.

## Which one to use

| Problem | Try first |
|---|---|
| The model does not fit in memory | Quantisation |
| One user waits too long for each token | Speculative decoding |
| Many users, and the GPU is already busy | Batching and quantisation |

Speculative decoding needs extra memory for the small model, so it does not help a model that barely fits.

## Common mistakes

- Judging a quantised model by a few chats. Compare both versions on your evaluation set, above all on hard cases.
- Expecting speculation to help everywhere. It works best when the text is predictable, such as code, and less well when the server is already full.

## What the research shows

GPTQ (Frantar et al., 2022) reduced models with 175 billion parameters to **3 or 4 bits** per weight in about four GPU hours, with very little loss in accuracy. Leviathan et al. (2022) made an 11-billion-parameter model **2 to 3 times faster** with speculative decoding, without changing its output.

# Objectives

- quantise a short list of numbers by hand and find the error
- predict how many tokens one speculative step produces
- choose between quantisation, speculation and batching for a given problem

# Exercise

Write `quantise(values, bits)`. The largest whole number is `2 ** (bits - 1) - 1`, and the scale maps the largest absolute value to it. Return the list of whole numbers, rounded with `round`. If every value is 0, return only zeros. The list is never empty.

```python starter
def quantise(values, bits):
    top = 2 ** (bits - 1) - 1
    # What if every value is 0?
    ...
```

```python solution
def quantise(values, bits):
    top = 2 ** (bits - 1) - 1
    scale = max(abs(v) for v in values) / top
    if scale == 0:
        return [0] * len(values)
    return [round(v / scale) for v in values]
```

```python checks
quantise([-1, 0.2, 0.6], 4)  # => [-7, 1, 4]
quantise([-1, 0.2, 0.6], 8)  # => [-127, 25, 76]
quantise([0, 0], 4)  # => [0, 0]
quantise([10, 0.2, 0.6], 4)  # => [7, 0, 0]
```

# Hints

- Find the largest absolute value first. `max(values)` misses a large negative number, so use `abs`.
- The scale is that value divided by `top`. Each result is the value divided by the scale, rounded. `int` would cut off the decimals instead of rounding.
- With only zeros the scale is 0, and dividing by it raises a `ZeroDivisionError`. Handle that case before you divide.

# Learn more

- video | [Deep Dive: Optimizing LLM inference](https://www.youtube.com/watch?v=hMs8VNRy5Ys&t=977s) | Julien Simon | From 16:17: speculative decoding and its variants.
- read | [GPTQ: Accurate Post-Training Quantization](https://arxiv.org/abs/2210.17323) | Frantar et al., 2022 | Large models in 3 or 4 bits.
- read | [Fast Inference from Transformers via Speculative Decoding](https://arxiv.org/abs/2211.17192) | Leviathan et al., 2022 | The original paper.
