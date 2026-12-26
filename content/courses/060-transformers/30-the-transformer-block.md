---
title: The transformer block
minutes: 13
keywords: transformer architecture LLM large language model decoder encoder feed-forward position RoPE GPT-2 parameters
---

Attention moves information between tokens, but on its own it is not a language model. It only mixes vectors: it does little with the result, it does not know the order of the words, and it is hard to train when stacked many times. The **transformer block** adds what is missing, and a model is a tall stack of such blocks.

## Two parts, one pattern

- **Self-attention** moves information between tokens.
- A **feed-forward network** then processes each token on its own. It is two dense layers with an activation in between, and it is usually wider in the middle.

Both parts are wrapped in the same way, with normalisation before and a residual connection around:

```python
x = x + attention(norm(x))
x = x + feed_forward(norm(x))
```

You know both tools from the lesson on stable training. The original transformer applied the normalisation after each part. Most newer models apply it before, as here, because that trains more reliably in deep stacks.

```check
In a transformer, token 3 is a name and token 10 is "she". Which part can bring information about the name to token 10?
- [ ] The feed-forward network, because it has the most parameters
- [x] Self-attention, because it is the only part that mixes tokens
- [ ] The normalisation, because it averages over the text
- [ ] The residual connection, because it carries the inputs forward
> The other three parts treat each token separately. The residual connection of token 10 carries only token 10's own vector. Once attention has copied the information over, the feed-forward network can work with it.
```

## From tokens to a prediction

Follow the shapes through a small model with a size of 768 and a text of 100 tokens:

| Step | Shape |
|---|---|
| token IDs | `(100,)` |
| look up a vector for each token (**embedding**) | `(100, 768)` |
| after each block | `(100, 768)` |
| multiply by a final matrix to score the vocabulary | `(100, 50257)` |
| softmax of the last row | probabilities for the next token |

The shape does not change from block to block. This is why blocks can be stacked.

## Position information

Attention compares vectors and ignores where they stand. An encoder without extra help would treat "dog bites man" and "man bites dog" as the same set of words. A causal mask gives a decoder only a weak hint about the order. So the model also needs **position information**. The original transformer added a position vector to each input. Many newer models rotate the queries and keys by an angle that depends on the position (**RoPE**).

## Encoder and decoder

| | Encoder | Decoder |
|---|---|---|
| Each token sees | the whole text | itself and earlier tokens |
| Example | BERT | GPT |
| Good at | classifying, searching, finding names in a text | writing text |

A **large language model (LLM)** is usually a decoder trained on a lot of text to predict the next token. For sorting support tickets into ten groups, a small encoder is often faster and cheaper than an LLM.

## Worked example: counting parameters

Take one block with a model size of 768 and a feed-forward size of 3,072, without biases and normalisation:

- Attention has four 768 x 768 matrices (query, key, value and output): about 2.36 million.
- The feed-forward network has 768 x 3,072 and 3,072 x 768: about 4.72 million.

So two thirds of the block is the feed-forward network. Twelve such blocks hold about 85 million parameters. The token embeddings add 50,257 x 768, about 39 million. Together that is the size of the smallest GPT-2 model, about 124 million.

```check
You double the model size from 768 to 1,536, and the feed-forward size with it. What happens to the parameters of a block?
- [ ] They double, because each vector is twice as long
- [x] They become 4 times as many, because both sides of each matrix double
- [ ] They become 8 times as many, because there are more heads as well
- [ ] They stay the same, because the text is no longer
> Each matrix goes from n x m to 2n x 2m, which is 4 times the numbers. Splitting into more heads divides the same matrices differently and adds nothing. A longer text adds no weights to these matrices either; it adds work.
```

## Common mistakes

- **Thinking that attention holds most of the weights.** In a classic block, the feed-forward network is twice as large.
- **Assuming that a longer context makes the attention matrices bigger.** The matrices depend on the model size only. The work grows with the text.
- **Using an encoder to write text.** It was trained with the whole text in view, so it has not learned to continue one.

# Objectives

- say what each part of a transformer block contributes
- follow the shapes from token IDs to next-token probabilities
- estimate the parameters of a block from its sizes

# Exercise

Write `causalMask(n)`. It returns an `n` by `n` array (a list of rows) to add to the attention scores: `0` where token `row` may look at token `column`, and `-Infinity` where token `column` comes later. A token may look at itself.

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

# Hints

- Write out the 3 by 3 case on paper first. Which corner holds the `-Infinity` entries?
- "Later" means that the column number is larger than the row number.
- Build one row at a time with two loops. Make a new array for each row, because a shared one would change all rows at once.

# Learn more

- video | [Let's build GPT: from scratch, in code](https://www.youtube.com/watch?v=kCc8FmEb1nY&t=5065s) | Andrej Karpathy | From 1:24:25: feed-forward layers, residual connections and layer norm.
- read | [Attention Is All You Need](https://arxiv.org/abs/1706.03762) | Vaswani et al., 2017 | The original transformer paper.
