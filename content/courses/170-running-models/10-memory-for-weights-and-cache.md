---
title: Memory for weights and cache
minutes: 10
keywords: GPU memory VRAM KV cache size parameters
---

Before you run a model on your own hardware, work out whether it fits. Two things take most of the memory.

**The weights** have a fixed size: the number of parameters times the bytes for each. A model with 8 billion parameters needs 16 GB with 2 bytes per number, and about 4 GB with half a byte (4 bits).

**The KV cache** grows with use. For every token of every running conversation, each layer stores a key and a value:

```text
bytes per token = 2 x layers x key-value heads x head size x bytes per number
```

The 2 stands for one key and one value. Many models share key-value heads between several query heads, exactly to make this smaller.

## Worked example

An 8-billion-parameter model has 32 layers, 8 key-value heads and a head size of 128, with 2 bytes per number:

- One token needs `2 x 32 x 8 x 128 x 2 = 131,072` bytes.
- A conversation of 8,000 tokens needs about 1.05 GB.
- On a GPU with 24 GB, the weights take 16 GB and leave 8 GB.
- So at most **7 such conversations** fit at once, and fewer in practice, because the software needs memory too.

The model fits easily. The number of users is what runs into the limit.

## Common mistakes

- Planning for the weights only. Under load, the cache can need more memory than the model.
- Offering the longest possible context to everyone. A conversation with ten times the tokens takes ten times the cache.
- Confusing memory for running with memory for training. Training also stores gradients and optimiser state, and needs several times as much.

# Exercise

Write `maxUsers(gpuBytes, weightBytes, bytesPerToken, tokensPerUser)`: how many full conversations fit next to the weights? Return 0 if the model itself does not fit.

```js starter
function maxUsers(gpuBytes, weightBytes, bytesPerToken, tokensPerUser) {
}
```

```js solution
function maxUsers(gpuBytes, weightBytes, bytesPerToken, tokensPerUser) {
  const free = gpuBytes - weightBytes;
  return Math.max(0, Math.floor(free / (bytesPerToken * tokensPerUser)));
}
```

```js checks
maxUsers(24e9, 16e9, 131072, 8000) // => 7
maxUsers(24e9, 4e9, 131072, 8000) // => 19
maxUsers(24e9, 28e9, 131072, 8000) // => 0
maxUsers(100, 50, 5, 10) // => 1
```

# Learn more

- video | [The KV Cache: Memory Usage in Transformers](https://www.youtube.com/watch?v=80bIUggRJf4) | Efficient NLP | How the cache works. The memory example starts at 5:55.
- read | [Transformer Inference Arithmetic](https://kipp.ly/transformer-inference-arithmetic/) | kipply | Estimate memory and speed with simple formulas.
