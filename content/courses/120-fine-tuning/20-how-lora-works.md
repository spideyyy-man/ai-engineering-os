---
title: How LoRA works
minutes: 13
keywords: LoRA QLoRA PEFT adapter low-rank rank alpha merge
---

Suppose you want to fine-tune a model with 8 billion parameters. Its weights take 16 GB at 2 bytes each. But full training also stores a gradient and the optimiser's running averages for every weight, which adds up to about 16 bytes per parameter in a common set-up: **128 GB**. That is more than most single GPUs hold, and each tuned version is another full copy of the model.

**LoRA** (low-rank adaptation) freezes the original matrix `W` and learns a small correction made of two thin matrices:

```python
output = x @ W + scale * (x @ A @ B)
```

`A` has as many rows as `W` and only a few columns. That number of columns is the **rank**. `B` turns these few values back into a full output. Multiplied together, `A @ B` has the same shape as `W`, but it is built from far fewer numbers.

See what "built from fewer numbers" looks like:

```python run
import numpy as np

rng = np.random.default_rng(0)
rank = 1
A = rng.normal(size=(8, rank))
B = rng.normal(size=(rank, 8))

print("numbers trained:", A.size + B.size, "instead of", 8 * 8)
print("rank of A @ B:", np.linalg.matrix_rank(A @ B))
A, B, A @ B
```

At rank 1, every row of `A @ B` is the same row, only scaled or with its sign flipped. That is a strong limit on what the correction can say. Set `rank` to 2, then to 8. The pattern becomes richer, and at 8 you train more numbers than the matrix has.

After training you can keep `A` and `B` as a small file, an **adapter**, and swap it for another one. Or you can **merge** it: `W + scale * (A @ B)` gives an ordinary matrix, so the model runs exactly as fast as before.

## Worked example

A matrix is 1,000 x 1,000, which is 1,000,000 numbers. With rank 4, `A` is 1,000 x 4 and `B` is 4 x 1,000:

- LoRA trains 4,000 + 4,000 = 8,000 numbers, or 0.8%.
- Rank 16 trains 32,000, or 3.2%.

For a 4096 x 4096 matrix at rank 8, it is 65,536 numbers instead of about 16.8 million: 0.4%. The larger the matrix, the smaller the share.

```widget
lora-parameters
```

```check
A feed-forward matrix has 4,096 rows and 16,384 columns. How many numbers does LoRA train for it at rank 8?
- [ ] 32,768
- [ ] 65,536
- [x] 163,840
- [ ] 262,144
> `A` is 4,096 x 8 = 32,768 numbers and `B` is 8 x 16,384 = 131,072. Together that is 163,840. 32,768 counts only `A`, and 65,536 treats the matrix as square.
```

At the start, `A` holds small random numbers and `B` holds zeros. So `A @ B` is zero, and training begins from exactly the original model.

Here LoRA learns a correction. The correction we want has rank 2, and the loop is plain gradient descent on the error:

```python run
wanted = rng.normal(size=(8, 2)) @ rng.normal(size=(2, 8))

def train(rank, a_size=0.1, steps=500):
    A = rng.normal(size=(8, rank)) * a_size
    B = np.zeros((rank, 8))
    for _ in range(steps):
        error = A @ B - wanted
        A, B = A - 0.02 * error @ B.T, B - 0.02 * A.T @ error
    return abs(A @ B - wanted).mean()

for rank in (1, 2, 4):
    print(f"rank {rank}: average error {train(rank):.3f}")
```

Rank 1 cannot reach the target, however long you train. Rank 2 can, and rank 4 brings nothing more. This is why you raise the rank only while your evaluation improves.

```check
What would happen if both `A` and `B` started at zero?
- [x] Neither matrix would ever change, so nothing is learned
- [ ] The model would lose what it learned in pretraining
- [ ] Training would work the same, because the product is zero either way
- [ ] Training would be faster, because there is less to compute
> The gradient of `A` is multiplied by `B`, and the gradient of `B` by `A`. If both are zero, both gradients are zero and no step moves anything. With a random `A`, `B` can start to learn at once.
```

Add `print(train(2, a_size=0))` to the block above to see it. The error stays at 0.81, the size of the correction itself.

## QLoRA: when the frozen model is too large

LoRA removes most of the training memory, but the frozen weights must still be loaded. **QLoRA** stores them in 4 bits. For the model with 8 billion parameters:

| Method | Frozen weights | Trained | Rough memory |
|---|---|---|---|
| Full fine-tuning | none | all 8 billion | 128 GB |
| LoRA | 16 bits: 16 GB | often under 1% | 16 GB and some working memory |
| QLoRA | 4 bits: about 4 GB | often under 1% | 4 GB and some working memory |

The working memory depends on the length of your examples and on how many you process at once. The price of QLoRA is slower training steps and a small rounding error in the frozen weights.

## In code

With Hugging Face's PEFT library, the choice comes down to a few lines:

```python
from peft import LoraConfig, get_peft_model

config = LoraConfig(
    r=16,                         # the rank
    lora_alpha=32,                # scale = lora_alpha / r, here 2
    target_modules="all-linear",  # which layers get an adapter
    task_type="CAUSAL_LM",
)
model = get_peft_model(model, config)
model.print_trainable_parameters()
```

- **Rank**: 8 to 32 is a common starting range. Raise it only if a higher rank improves your evaluation.
- **Which layers**: include the feed-forward layers. Adapting only the attention layers often does worse.
- **Learning rate**: usually higher than for full fine-tuning. Values around ten times higher have worked well.

## Common mistakes

- Loading an adapter on a different base model from the one it was trained on. The shapes may fit, and the output is still nonsense.
- Changing the rank and leaving `lora_alpha` as it is. This also changes the scale, so you test two things at once.
- Assuming LoRA needs little memory. The full model must still be loaded, and that is the problem QLoRA helps with.
- Choosing LoRA to teach large amounts of new material. A small correction holds a style or a task well, and has less room for a new language.

## What the research shows

In the original paper (2021), LoRA cut the trained parameters of GPT-3 by up to **10,000 times** and the memory for training by 3 times, with quality similar to full fine-tuning. QLoRA (2023) made it possible to tune a 65-billion-parameter model on a single 48 GB GPU. Thinking Machines (2025) compared LoRA with full fine-tuning again and found the same results on small and medium datasets, as long as all layers were adapted.

# Objectives

- compute how many numbers LoRA trains for a matrix of any shape
- estimate whether a model fits on a GPU with full fine-tuning, LoRA or QLoRA
- choose a rank, a scale and target layers for a first run

# Exercise

Write two functions.

- `lora_params(rows, columns, rank)` returns how many values LoRA trains for one matrix of that size. The matrix need not be square.
- `lora_share(shapes, rank)` looks at a whole model. `shapes` is a list of `(rows, columns)` tuples, one for each adapted matrix, and is never empty. Return all trained values divided by all values in these matrices, from 0 to 1 and without rounding.

```python starter
def lora_params(rows, columns, rank):
    # A is rows x rank, B is rank x columns
    ...


def lora_share(shapes, rank):
    ...
```

```python solution
def lora_params(rows, columns, rank):
    return rows * rank + rank * columns


def lora_share(shapes, rank):
    trained = sum(lora_params(rows, columns, rank) for rows, columns in shapes)
    full = sum(rows * columns for rows, columns in shapes)
    return trained / full
```

```python checks
lora_params(4096, 4096, 8)  # => 65536
lora_params(4096, 16384, 8)  # => 163840
lora_share([(4096, 4096)], 8)  # => 0.00390625
lora_share([(10, 10), (10, 30)], 2)  # => 0.3
```

# Hints

- Count the values in `A` and in `B` separately. Each is its number of rows times its number of columns.
- For the share, make two totals over all shapes: the trained values and the full size. `sum` with `for rows, columns in shapes` does each in one line.
- Do not average the shares of the single matrices, because a large matrix counts for more. In the last check, 40 + 80 trained values out of 100 + 300 give 0.3, while the average of the two shares is about 0.33.

# Learn more

- video | [What is Low-Rank Adaptation (LoRA)](https://www.youtube.com/watch?v=DhRoTONcyZE) | Edward Hu | A 7-minute explanation by one of the inventors. Choosing the rank starts at 3:14.
- read | [LoRA: Low-Rank Adaptation of Large Language Models](https://arxiv.org/abs/2106.09685) | Hu et al., 2021 | The original paper.
- read | [QLoRA: Efficient Finetuning of Quantized LLMs](https://arxiv.org/abs/2305.14314) | Dettmers et al., 2023 | LoRA on top of a 4-bit model.
- read | [LoRA Without Regret](https://thinkingmachines.ai/blog/lora/) | Thinking Machines, 2025 | Experiments on rank, layers and learning rate, with advice you can apply.
