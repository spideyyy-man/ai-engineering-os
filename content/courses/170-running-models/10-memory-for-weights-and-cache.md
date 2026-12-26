---
title: Memory for weights and cache
minutes: 8
keywords: GPU memory VRAM KV cache size parameters
---

A model can run well in a test with one user and then stop with an out-of-memory error when ten people use it. You can predict this before you rent a GPU. Two things take most of the memory.

**The weights** have a fixed size: the number of parameters times the bytes for each. For a model with 8 billion parameters:

| Format | Bytes per number | Weights |
|---|---|---|
| float16 or bfloat16 | 2 | 16 GB |
| int8 | 1 | 8 GB |
| 4-bit | 0.5 | about 4 GB |

Here 1 GB means 10^9 bytes. Real 4-bit files are a little larger, because they also store the scales needed to undo the rounding.

**The KV cache** grows with use. In attention, each new token looks back at the **keys** and **values** of all earlier tokens. The server keeps them, so that it does not compute them again for every new token. So for every token of every running conversation, each layer stores a key and a value:

```text
bytes per token = 2 x layers x key-value heads
                  x head size x bytes per number
```

The first 2 stands for one key and one value. You find the other numbers in the model's configuration file.

Many models let several query heads share one key-value head, to make the cache smaller. This is called **grouped-query attention**. If the configuration lists 32 attention heads and 8 key-value heads, use 8 in the formula.

```check
Which change makes the cache of each running conversation smaller?
- [ ] Storing the weights in 4 bits
- [ ] Running fewer conversations at once
- [ ] Choosing a GPU with more memory
- [x] Choosing a model with fewer key-value heads
> The number of key-value heads is a factor in the formula. Storing the weights in 4 bits frees memory for more cache, but each conversation still needs as much as before.
```

> [!NOTE]
> The formula gives the usual case. Some models keep only a recent window of tokens in some layers, or store a compressed form of the keys and values. They need less, so check the model's documentation.

## Worked example

An 8-billion-parameter model has 32 layers, 8 key-value heads and a head size of 128, with 2 bytes per number:

- One token needs `2 x 32 x 8 x 128 x 2 = 131,072` bytes.
- A conversation of 8,000 tokens needs about 1.05 GB.
- On a GPU with 24 GB, the weights take 16 GB and leave 8 GB.
- So at most **7 such conversations** fit at once, and fewer in practice, because the software needs memory too.

The model fits easily. The number of users is what runs into the limit.

```widget
kv-cache-memory
```

The same calculation in Python:

```python
layers, kv_heads, head_size, bytes_per_number = 32, 8, 128, 2
per_token = 2 * layers * kv_heads * head_size * bytes_per_number
per_chat = per_token * 8_000
free = 24e9 - 8e9 * 2

print(per_token)              # 131072
print(per_chat / 1e9)         # 1.048576
print(int(free // per_chat))  # 7
```

```check
You move this model from the 24 GB GPU to one with 48 GB. How many such conversations fit now, before any overhead?
- [ ] 14
- [x] 30
- [ ] 45
- [ ] 7
> The weights still take 16 GB, so the free memory grows from 8 GB to 32 GB. 32 / 1.05 gives 30. Twice the memory gives about four times the users. The answer 45 forgets the weights.
```

## Common mistakes

- Planning for the weights only. Under load, the cache can need more memory than the model.
- Offering the longest possible context to everyone. A conversation with ten times the tokens takes ten times the cache.
- Confusing memory for running with memory for training. Training also stores gradients and optimiser state, and needs several times as much.
- Filling the last gigabyte. Leave some memory free for the serving software and for short peaks.

# Objectives

- compute the memory a model needs for its weights and for its cache
- estimate how many conversations fit on a GPU
- choose which change helps when memory runs out under load

# Exercise

Write `maxUsers(gpuBytes, weightBytes, bytesPerToken, tokensPerUser)`: how many full conversations fit next to the weights? All sizes are in bytes. Return a whole number, rounded down, and 0 if the model itself does not fit.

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

# Hints

- First find the memory that is left after the weights, and the memory that one conversation needs.
- Divide the two and round down. What sign does the result have when the model is larger than the GPU?
- `Math.floor` rounds down, and `Math.max(0, …)` turns a negative result into 0.

# Learn more

- video | [The KV Cache: Memory Usage in Transformers](https://www.youtube.com/watch?v=80bIUggRJf4) | Efficient NLP | How the cache works. The memory example starts at 5:55.
- read | [Transformer Inference Arithmetic](https://kipp.ly/transformer-inference-arithmetic/) | kipply | Estimate memory and speed with simple formulas.
