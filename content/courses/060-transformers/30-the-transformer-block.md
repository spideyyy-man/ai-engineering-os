---
title: The transformer block
minutes: 11
keywords: transformer architecture LLM large language model decoder encoder feed-forward
---

A **transformer** is a stack of identical blocks. Each block has two parts:

- **Self-attention** moves information between tokens.
- A **feed-forward network** then processes each token on its own.

Both parts use normalisation and a residual connection:

```python
x = x + attention(norm(x))
x = x + feed_forward(norm(x))
```

Attention alone does not know word order, so the model also needs **position information**. The original transformer added position vectors to the inputs; many newer models rotate the queries and keys instead (RoPE).

An **encoder** such as BERT sees the whole text at once. A **decoder** such as GPT sees only earlier tokens, which lets it generate text. A **large language model (LLM)** is usually a decoder trained on a lot of text to predict the next token.

## Worked example

Count the parameters of one block with a model size of 768 and a feed-forward size of 3,072, leaving out biases and normalisation:

- Attention has four 768 x 768 matrices (query, key, value and output): about 2.36 million.
- The feed-forward network has 768 x 3,072 and 3,072 x 768: about 4.72 million.

So about two thirds of the block is the feed-forward network. Twelve such blocks hold about 85 million parameters, which is most of the small GPT-2 model.

## Common mistakes

- Thinking the shape changes from block to block. Each block takes `(tokens, size)` and returns `(tokens, size)`, which is why blocks can be stacked.
- Assuming a longer context makes the attention matrices bigger. The number of parameters does not depend on the text length; the work does.

# Exercise

Write `causalMask(n)`. It returns an `n` by `n` array to add to the attention scores: `0` where token `row` may look at token `column`, and `-Infinity` where that token comes later.

```js starter
function causalMask(n) {
}
```

```js solution
function causalMask(n) {
  return Array.from({ length: n }, (_, row) =>
    Array.from({ length: n }, (_, column) => (column > row ? -Infinity : 0))
  );
}
```

```js checks
causalMask(1) // => [[0]]
causalMask(3).map((row) => row.map((x) => x === 0)) // => [[true,false,false],[true,true,false],[true,true,true]]
causalMask(2)[0][1] === -Infinity // => true
```

# Learn more

- video | [Let's build GPT: from scratch, in code](https://www.youtube.com/watch?v=kCc8FmEb1nY&t=5065s) | Andrej Karpathy | From 1:24:25: feed-forward layers, residual connections and layer norm.
- read | [Attention Is All You Need](https://arxiv.org/abs/1706.03762) | Vaswani et al., 2017 | The original transformer paper.
