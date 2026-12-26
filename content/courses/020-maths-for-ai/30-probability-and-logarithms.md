---
title: Probability and logarithms
minutes: 12
keywords: bayes theorem conditional probability log likelihood perplexity
---

A probability is a number from 0 to 1, and the probabilities of all possible outcomes add up to 1. A language model gives exactly that: one probability for every token it could write next.

A **conditional probability** answers a narrower question: how likely is A, *given* that B happened? The order matters. Most attacks may be flagged by your filter, while most flagged messages are still harmless.

**Logarithms** turn products into sums. The probability of a text is the product of many small numbers, which soon becomes too small for a computer to store. Adding logarithms avoids that, which is why losses use `log`.

## Worked example: a filter

1 message in 100 is an attack. Your filter flags 90% of attacks, but also 5% of normal messages. Out of 1,000 messages:

- 10 are attacks, and 9 of them are flagged.
- 990 are normal, and about 49.5 of them are flagged.
- So a flagged message is an attack in `9 / 58.5`, or about **15%** of cases.

This is **Bayes' theorem** done by counting. When something is rare, even a good test gives mostly false alarms.

## Worked example: perplexity

A model gives the four tokens of a text the probabilities 0.5, 0.25, 0.5 and 0.1. The average of `-log(p)` is about 1.27, and `exp(1.27)` is about **3.6**. That is the **perplexity**: on average, the model was as unsure as if it chose between 3.6 equally likely tokens. Lower is better.

## Common mistakes

- Swapping the condition. "90% of attacks are flagged" does not mean "90% of flagged messages are attacks".
- Multiplying hundreds of probabilities. The result becomes 0. Add the logarithms instead.

# Exercise

Write `perplexity(probabilities)`: `exp` of the average of `-log(p)`. It must also work for long texts.

```js starter
function perplexity(probabilities) {
  // Multiplying 2,000 probabilities gives 0, so add logarithms
}
```

```js solution
function perplexity(probabilities) {
  const total = probabilities.reduce((sum, p) => sum - Math.log(p), 0);
  return Math.exp(total / probabilities.length);
}
```

```js checks
perplexity([0.5, 0.5]) // => 2
perplexity([1, 1, 1]) // => 1
perplexity([0.25, 0.25, 0.25]) // => 4
perplexity(Array(2000).fill(0.1)) // => 10
```

# Learn more

- video | [Bayes theorem, the geometry of changing beliefs](https://www.youtube.com/watch?v=HZGCoVF3YvM) | 3Blue1Brown | The filter example, as a picture.
- video | [A Short Introduction to Entropy, Cross-Entropy and KL-Divergence](https://www.youtube.com/watch?v=ErfnhcEV1O8) | Aurélien Géron | From probabilities to the loss. The description corrects two slips.
- read | [Mathematics for Machine Learning](https://mml-book.github.io/) | Deisenroth, Faisal and Ong | A free textbook, with a chapter on probability.
