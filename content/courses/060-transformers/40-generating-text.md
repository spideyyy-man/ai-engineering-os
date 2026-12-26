---
title: Generating text
minutes: 10
keywords: temperature top-p sampling KV cache decoding inference
---

The model outputs a probability for every token in its vocabulary. We pick one, append it and repeat.

- **Temperature** below 1 sharpens the distribution; above 1 flattens it. At 0 we always take the most likely token.
- **Top-p** keeps the smallest set of tokens whose probabilities add up to `p`, then samples from those.

A **KV cache** stores the keys and values of earlier tokens, so each step only computes the new one. It saves a lot of time and costs memory that grows with the length of the text. Compare settings in the [Model playground](/playground/model).

## Worked example

The model gives these probabilities for the next word: "blue" 0.5, "clear" 0.3, "grey" 0.15, "falling" 0.05.

- **Greedy** always writes "blue".
- **Top-p with p = 0.8** keeps "blue" and "clear" and rescales them to 0.625 and 0.375.
- **Temperature 0.5** squares the probabilities and rescales them. "blue" rises to about 0.68 and "falling" drops below 0.01.

## Choosing settings

- Extracting data or classifying: temperature 0 or close to it.
- Brainstorming: a higher temperature, with top-p to cut off the unlikely tail.

## Common mistakes

- Expecting identical output at temperature 0. It is much more repeatable, but hosted models can still vary slightly.
- Changing temperature and top-p together. Change one at a time, or you will not know which one helped.

## What the research shows

Holtzman et al. (2019) found that always aiming for the most likely text makes output bland and repetitive, even with a good model. Their fix was to sample only from the likeliest group of tokens, which is what top-p does today.

# Exercise

Write `topP(probs, p)`. Keep the most likely tokens until their probabilities add up to at least `p`, set the rest to 0, and rescale so the result adds up to 1. Always keep at least one token.

```js starter
function topP(probs, p) {
  // Sort the positions by probability, keep each one's original place
}
```

```js solution
function topP(probs, p) {
  const order = probs.map((_, i) => i).sort((a, b) => probs[b] - probs[a]);
  const out = probs.map(() => 0);
  let mass = 0;
  for (const i of order) {
    if (mass > 0 && mass >= p) break;
    out[i] = probs[i];
    mass += probs[i];
  }
  return out.map((x) => x / mass);
}
```

```js checks
topP([0.25, 0.5, 0.25], 0.5) // => [0,1,0]
topP([0.125, 0.5, 0.25, 0.125], 0.75).map((x) => Number(x.toFixed(3))) // => [0,0.667,0.333,0]
topP([0.5, 0.25, 0.25], 1) // => [0.5,0.25,0.25]
topP([0.25, 0.75], 0) // => [0,1]
```

# Learn more

- video | [Transformers, the tech behind LLMs](https://www.youtube.com/watch?v=wjZofJX0v4M&t=1342s) | 3Blue1Brown | From 22:22: softmax with temperature.
- read | [How to generate text](https://huggingface.co/blog/how-to-generate) | Hugging Face | Greedy search, beam search, top-k and top-p compared.
- read | [The Curious Case of Neural Text Degeneration](https://arxiv.org/abs/1904.09751) | Holtzman et al., 2019 | The paper behind top-p sampling.
