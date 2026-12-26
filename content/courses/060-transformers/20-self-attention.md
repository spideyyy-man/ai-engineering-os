---
title: Self-attention
minutes: 14
---

**Self-attention** lets each token gather information from the others. Every token produces three vectors:

- a **query**: what am I looking for?
- a **key**: what do I contain?
- a **value**: what do I pass on?

```python
scores = Q @ K.T / sqrt(d_k)
weights = softmax(scores)
output = weights @ V
```

Dividing by `sqrt(d_k)` stops the scores growing with vector size, which would push softmax into a region with tiny gradients. A decoder also applies a **causal mask**, so a token cannot look at later ones. **Multi-head** attention runs several smaller attentions side by side so each can learn a different relation.

## Worked example

One query `[1, 0]` looks at two keys, `[1, 0]` and `[0, 1]`, so `d_k = 2`:

- Scores: 1 and 0. Divided by `sqrt(2)`: 0.71 and 0.
- Softmax gives weights of about 0.67 and 0.33.
- If the values are `[10]` and `[0]`, the output is about 6.7.

The first token matches the query better, so it contributes twice as much.

## What it costs

Every token is compared with every other, so the number of scores grows with the **square** of the length. Twice the text means four times the scores. This is one reason long contexts are expensive.

## Common mistakes

- Applying the causal mask after softmax. The weights then no longer add up to 1. Add minus infinity to the scores before softmax.
- Reading attention weights as an explanation of the answer. They show where information moved, not why the model decided something.

# Exercise

Write `attention(query, keys, values)` for one query. Score each key with `dot(query, key) / sqrt(d)`, where `d` is the query length, apply softmax, and return the weighted sum of the values.

```js starter
function attention(query, keys, values) {
  // 1. scores  2. softmax  3. weighted sum
}
```

```js solution
function attention(query, keys, values) {
  const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  const scores = keys.map((key) => dot(query, key) / Math.sqrt(query.length));
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - max));
  const total = exps.reduce((a, b) => a + b, 0);
  return values[0].map((_, j) => values.reduce((sum, value, i) => sum + (exps[i] / total) * value[j], 0));
}
```

```js checks
attention([0, 0], [[1, 0], [0, 1]], [[2, 0], [4, 8]]) // => [3,4]
attention([1000, 0, 0, 0], [[1, 0, 0, 0], [0, 1, 0, 0]], [[1], [5]]) // => [1]
attention([1, 1, 1, 1], [[1, 1, 1, 1], [0, 0, 0, 0]], [[1], [0]]).map((x) => Number(x.toFixed(3))) // => [0.881]
```

# Learn more

- video | [Attention in transformers, step-by-step](https://www.youtube.com/watch?v=eMlx5fFNoYc) | 3Blue1Brown | Queries, keys and values as pictures. Masking starts at 11:08.
- read | [The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/) | Jay Alammar | Follow the vectors through every step.
