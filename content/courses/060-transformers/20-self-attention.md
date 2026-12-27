---
title: Self-attention
minutes: 12
keywords: query key value QKV softmax causal mask multi-head scaled dot product attention
---

"The trophy did not fit in the suitcase because **it** was too big." To handle "it", a model must connect the word to "trophy", several words back. A plain layer that works on one token at a time cannot do that. **Self-attention** lets each token gather information from the others, and lets the model learn which ones matter.

## Query, key and value

Every token starts as a vector. Three weight matrices turn it into three new vectors:

- a **query**: what am I looking for?
- a **key**: what do I contain?
- a **value**: what do I pass on?

Compare it with a search in a library. Your question is the query, the titles on the book covers are the keys, and the contents are the values. In a library you take one book. Attention takes a mix of all of them, with more from the ones that match better.

Three steps produce the new vector for a token:

1. **Score** its query against every key with a dot product, and divide by `sqrt(d_k)`, where `d_k` is the length of a key.
2. **Softmax** turns the scores into weights that are positive and add up to 1.
3. **Mix** the values with these weights.

## Worked example

One query `[1, 0]` looks at two keys, `[1, 0]` and `[0, 1]`. The values are `[10]` and `[0]`:

```python run
import numpy as np

def softmax(x):
    e = np.exp(x - x.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

query = np.array([1, 0])
keys = np.array([[1, 0], [0, 1]])
values = np.array([[10], [0]])

scores = keys @ query / np.sqrt(2)   # d_k is 2
weights = softmax(scores)

scores, weights, weights @ values
```

The first token matches the query better, so it contributes about twice as much: 0.67 against 0.33. The output is about 6.7.

**Try it:** a longer query is a stronger opinion. With `[5, 0]`, nearly all the weight goes to the first token. With `[0, 0]`, both get half.

```check
In the example, the values change from [10] and [0] to [100] and [0]. The queries and keys stay the same. What happens to the weights?
- [ ] The first weight rises towards 1, because its value is now larger
- [ ] Both weights become 10 times larger
- [x] They stay at about 0.67 and 0.33
- [ ] They become equal, because softmax evens out large numbers
> The weights come only from queries and keys. The values are what gets mixed afterwards, so the output becomes 67, but the weights do not move.
```

## All tokens at once

With one row per token, matrices do the work for the whole text:

```python run
rng = np.random.default_rng(0)
x = rng.normal(size=(5, 16))              # 5 tokens, 16 numbers each
W_q, W_k, W_v = (rng.normal(0, 0.25, (16, 8)) for _ in range(3))

Q, K, V = x @ W_q, x @ W_k, x @ W_v       # each (5, 8)
scores = Q @ K.T / np.sqrt(8)             # (5, 5)
scores += np.triu(np.full((5, 5), -np.inf), k=1)   # hide later tokens
weights = softmax(scores)
output = weights @ V                      # (5, 8)

weights, output
```

`weights[i, j]` says how much token `i` takes from token `j`, so each row adds up to 1. The matrices are random here. Training is what makes the weights useful. The line with `np.triu` is explained next.

## Two additions

**The causal mask.** A model that writes text must learn to predict the next token without seeing it. So each token may look only at itself and at earlier tokens. We add minus infinity to the scores of later tokens, and softmax turns those into weights of exactly 0.

In the picture above, that is the empty triangle at the top right. **Try it:** put a `#` in front of the line with `np.triu`. The triangle fills up, and every token now sees the future.

**Multi-head attention.** One set of queries and keys can follow only one pattern. So the model runs several smaller attentions side by side, each with its own matrices, and joins the results. One head might connect "it" to a noun while another looks at the word just before.

```check
A model with a causal mask reads 6 tokens. What are the attention weights of the very first token?
- [ ] About 0.17 on each of the 6 tokens
- [ ] 0 everywhere, because it has nothing to look at
- [x] 1 on itself and 0 on the others
- [ ] They depend on the queries and keys, so nobody can say
> All later tokens are masked, so only its own score is left. Softmax over a single score is always 1, whatever the score is.
```

```widget
self-attention
```

## Why divide by the square root?

The dot product of two random vectors tends to grow with their length:

```python run
for size in [2, 32, 512]:
    a, b = rng.normal(size=(2, 1000, size))   # 1,000 pairs of vectors
    dots = (a * b).sum(axis=1)
    few = softmax(dots[:5])
    print(f"length {size:3}: typical size {dots.std():5.1f}  weights {few.round(2)}")
```

With 512 numbers, the products are typically 16 times larger than with 2. Such scores push softmax to almost 0 and 1, where its slope is nearly flat and training stalls. Dividing by `sqrt(d_k)` cancels this growth.

**Try it:** divide `dots` by `np.sqrt(size)` in the line that computes it. All three lengths now give scores of a similar size.

## What it costs

Every token is compared with every other, so the number of scores grows with the **square** of the length. From 1,000 to 10,000 tokens, the scores go from 1 million to 100 million. This is one reason why long contexts are expensive.

## Common mistakes

- **Applying the causal mask after softmax.** Setting weights to 0 at that point leaves rows that no longer add up to 1. Add minus infinity to the scores before softmax.
- **Mixing up the axis of softmax.** Each *row* must add up to 1: one token's attention, shared out over the others.
- **Reading attention weights as an explanation of the answer.** They show where information moved, not why the model decided something.

# Objectives

- compute the attention output for one query by hand
- explain which part of the result comes from queries, keys and values
- apply a causal mask in the right place

# Exercise

Write `attention(query, keys, values)` for one query. `keys` and `values` are lists of vectors, with one value for each key. Score each key with `dot(query, key) / sqrt(d)`, where `d` is the length of the query. Apply softmax, and return the weighted sum of the values as a list. It must also work when a score is 1,000 or more. Do not round.

```python starter
import math

def attention(query, keys, values):
    # 1. scores  2. softmax  3. weighted sum
    scores = [math.sumprod(query, key) for key in keys]
    ...
```

```python solution
import math

def softmax(scores):
    top = max(scores)
    exps = [math.exp(score - top) for score in scores]
    total = sum(exps)
    return [e / total for e in exps]

def attention(query, keys, values):
    scale = math.sqrt(len(query))
    weights = softmax([math.sumprod(query, key) / scale for key in keys])
    return [math.sumprod(weights, column) for column in zip(*values)]
```

```python checks
attention([0, 0], [[1, 0], [0, 1]], [[2, 0], [4, 8]])  # => [3, 4]
attention([2000, 0, 0, 0], [[1, 0, 0, 0], [0, 1, 0, 0]], [[1], [5]])  # => [1]
[round(x, 3) for x in attention([1, 1, 1, 1], [[1, 1, 1, 1], [0, 0, 0, 0]], [[1], [0]])]  # => [0.881]
```

# Hints

- `math.sumprod(a, b)` is the dot product of two lists. The starter still has to divide each score by the square root of the length.
- `math.exp(1000)` raises an `OverflowError`. Subtract the largest score from all scores before you apply `exp`. The weights stay the same.
- The output has as many numbers as one value vector. `zip(*values)` gives you the values column by column, and each output number is the dot product of the weights with one column.

# Learn more

- video | [Attention in transformers, step-by-step](https://www.youtube.com/watch?v=eMlx5fFNoYc) | 3Blue1Brown | Queries, keys and values as pictures. Masking starts at 11:08.
- read | [The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/) | Jay Alammar | Follow the vectors through every step.
