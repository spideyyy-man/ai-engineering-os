---
title: Transformers and LLMs
topic: Transformers
level: Intermediate
description: Tokens, self-attention and how a language model writes text one token at a time.
tags: Attention, Tokenization, LLM
---

# Quiz

## Which pair does BPE merge at each step of training?

- [x] The most frequent neighbouring pair
- [ ] The pair that makes the longest token
- [ ] The rarest neighbouring pair
- [ ] The pair with the best meaning

> Merging the most frequent pair makes common words and word parts into single tokens. BPE only counts and knows nothing about meaning.

## Why are attention scores divided by √d_k?

- [ ] To make each row of weights add up to 1
- [x] To keep softmax away from its flat regions
- [ ] To hide the tokens that come later
- [ ] To reduce the number of scores

> Dot products grow with vector size. Large scores push softmax to nearly 0 or 1, where gradients almost vanish. Softmax itself makes the weights add up to 1.

## What does a causal mask prevent?

- [x] Attending to later tokens
- [ ] Attending to the token itself
- [ ] Attending to tokens far in the past
- [ ] Attending to repeated tokens

> A decoder learns to predict the next token, so it must not see the tokens that come later. It may look at itself and at everything before it.

## The text gets twice as long. How many attention scores are there now?

- [ ] The same number
- [ ] Twice as many
- [x] Four times as many
- [ ] Eight times as many

> Every token is compared with every other, so the number of scores grows with the square of the length.

## Which parts of a transformer block work on each token separately?

- [ ] Self-attention and normalisation
- [ ] Self-attention and the feed-forward network
- [ ] Only self-attention
- [x] The feed-forward network and normalisation

> Attention is the only place where tokens exchange information. Everything else handles one token's vector at a time.

## You must sort millions of short reviews into "positive" and "negative" at low cost. What is a good first choice?

- [ ] A large decoder with a high temperature
- [x] A small encoder trained for this task
- [ ] A decoder without a causal mask
- [ ] A tokenizer with a larger vocabulary

> Nothing has to be written, so generation is wasted effort. An encoder reads the whole review at once, and a small one is fast and cheap.

## Lowering the temperature makes output…

- [ ] More accurate
- [ ] More varied
- [x] More predictable
- [ ] Shorter

> A lower temperature gives likely tokens an even larger share, so the same choices come up more often. A likely token can still be wrong.

## What does top-p = 0.9 do?

- [ ] Keeps 90% of the tokens in the vocabulary
- [ ] Removes every token with a probability below 0.9
- [ ] Sets the probability of the best token to 0.9
- [x] Keeps the likeliest tokens that together reach 90%

> It keeps the smallest group of likely tokens whose probabilities reach 0.9, and cuts off the unlikely rest. The group can be one token or hundreds.

## What does a KV cache trade?

- [ ] Accuracy for speed
- [x] Memory for speed
- [ ] Speed for a longer context
- [ ] Memory for accuracy

> It stores the keys and values of earlier tokens so that they need not be computed again. The results are the same, and the memory grows with the text.

## Why does writing 1,234,567 with commas help some models add?

- [ ] It makes the number shorter in tokens
- [ ] It tells the model to use a calculator
- [ ] It turns the number into a word it knows
- [x] The groups line up with thousands and ones

> Without commas, groups counted from the left depend on the length of the number. Commas group the digits from the right. They add tokens, not fewer.
