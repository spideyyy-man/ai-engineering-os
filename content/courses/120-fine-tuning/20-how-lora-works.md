---
title: How LoRA works
minutes: 12
---

Full fine-tuning updates every weight. **LoRA** freezes the original matrix `W` and learns a small correction made of two thin matrices:

```python
output = x @ W + scale * (x @ A @ B)
```

For a 4096 x 4096 matrix at rank 8, that is 65,536 trained numbers instead of about 16.8 million. The adapter is a small file you can swap or merge into the model.

**QLoRA** also stores the frozen weights in 4-bit form, so larger models fit on one GPU.

## Worked example

A matrix is 1,000 x 1,000, which is 1,000,000 numbers. With rank 4, `A` is 1,000 x 4 and `B` is 4 x 1,000:

- LoRA trains 4,000 + 4,000 = 8,000 numbers, or 0.8%.
- Rank 16 trains 32,000, or 3.2%.

One of the two matrices starts at zero, so the correction starts at zero too. Training begins from exactly the original model.

## Settings that matter

- **Rank**: 8 to 32 is a common starting range. Raise it only if a higher rank improves your evaluation.
- **Which layers**: often the attention matrices, and sometimes the feed-forward ones.
- **Learning rate**: usually higher than for full fine-tuning.

## Common mistakes

- Loading an adapter on a different base model from the one it was trained on.
- Assuming LoRA needs little memory. The full model must still be loaded, and that is the problem QLoRA helps with.

## What the research shows

In the original paper, LoRA cut the trained parameters of GPT-3 by up to **10,000 times** and the memory for training by 3 times, with quality similar to full fine-tuning. QLoRA stores the frozen model in 4 bits, which made it possible to tune a 65-billion-parameter model on a single 48 GB GPU.

# Exercise

Write `loraParams(rows, columns, rank)`, the number of values LoRA trains for one matrix, and `loraShare(rows, columns, rank)`, that number as a share of the full matrix.

```js starter
function loraParams(rows, columns, rank) {
  // A is rows x rank, B is rank x columns
}

function loraShare(rows, columns, rank) {
}
```

```js solution
function loraParams(rows, columns, rank) {
  return rows * rank + rank * columns;
}

function loraShare(rows, columns, rank) {
  return loraParams(rows, columns, rank) / (rows * columns);
}
```

```js checks
loraParams(4096, 4096, 8) // => 65536
loraShare(4096, 4096, 8) // => 0.00390625
loraParams(10, 20, 2) // => 60
```

# Learn more

- video | [What is Low-Rank Adaptation (LoRA)](https://www.youtube.com/watch?v=DhRoTONcyZE) | Edward Hu | A 7-minute explanation by one of the inventors. Choosing the rank starts at 3:14.
- read | [LoRA: Low-Rank Adaptation of Large Language Models](https://arxiv.org/abs/2106.09685) | Hu et al., 2021 | The original paper.
- read | [QLoRA: Efficient Finetuning of Quantized LLMs](https://arxiv.org/abs/2305.14314) | Dettmers et al., 2023 | LoRA on top of a 4-bit model.
