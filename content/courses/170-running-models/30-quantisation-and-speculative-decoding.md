---
title: Quantisation and speculative decoding
minutes: 10
keywords: quantization 4-bit int8 GPTQ draft model faster
---

Two ideas make a model cheaper to run without training it again.

**Quantisation** stores numbers with fewer bits. Divide each weight by a **scale**, round to a whole number, and keep the scale to undo it later. The model gets smaller, and often faster, because less data moves through memory.

**Speculative decoding** uses a small, fast model to guess the next few tokens. The large model checks all the guesses in one step, keeps those it agrees with, and corrects the first wrong one. With the right method the output follows exactly the large model's own probabilities: you gain speed, not a different answer.

## Worked example: quantisation

Store `[-1.0, 0.2, 0.6]` in 4 bits, using whole numbers from -7 to 7:

- The largest value is 1.0, so the scale is `1.0 / 7`, about 0.143.
- Dividing gives -7, 1.4 and 4.2. Rounding gives **-7, 1 and 4**.
- Restored: -1.0, 0.143 and 0.571. The largest error is about 0.06.

One very large weight would raise the scale and make all the others less exact. That is why real methods use a separate scale for each small group.

## Worked example: speculation

The small model guesses 4 tokens. The large model agrees with the first 3 and corrects the fourth. One step of the large model produced **4 tokens instead of 1**. If the first guess is already wrong, you still get 1 token, but the guessing was wasted.

## Common mistakes

- Judging a quantised model by a few chats. Compare both versions on your evaluation set, above all on hard cases.
- Expecting speculation to help everywhere. It works best when the text is predictable, such as code, and less well when the server is already full.

## What the research shows

GPTQ (Frantar et al., 2022) reduced models with 175 billion parameters to **3 or 4 bits** per weight in about four GPU hours, with very little loss in accuracy. Leviathan et al. (2022) made a large model **2 to 3 times faster** with speculative decoding and identical outputs.

# Exercise

Write `quantise(values, bits)`. The largest whole number is `2 ** (bits - 1) - 1`, and the scale maps the largest absolute value to it. Return the rounded whole numbers.

```js starter
function quantise(values, bits) {
  const top = 2 ** (bits - 1) - 1;
  // What if every value is 0?
}
```

```js solution
function quantise(values, bits) {
  const top = 2 ** (bits - 1) - 1;
  const largest = Math.max(...values.map(Math.abs));
  if (largest === 0) return values.map(() => 0);
  return values.map((v) => Math.round((v / largest) * top));
}
```

```js checks
quantise([-1, 0.2, 0.6], 4) // => [-7,1,4]
quantise([-1, 0.2, 0.6], 8) // => [-127,25,76]
quantise([0, 0], 4) // => [0,0]
quantise([10, 0.2, 0.6], 4) // => [7,0,0]
```

# Learn more

- video | [Deep Dive: Optimizing LLM inference](https://www.youtube.com/watch?v=hMs8VNRy5Ys&t=977s) | Julien Simon | From 16:17: speculative decoding and its variants.
- read | [GPTQ: Accurate Post-Training Quantization](https://arxiv.org/abs/2210.17323) | Frantar et al., 2022 | Large models in 3 or 4 bits.
- read | [Fast Inference from Transformers via Speculative Decoding](https://arxiv.org/abs/2211.17192) | Leviathan et al., 2022 | The original paper.
