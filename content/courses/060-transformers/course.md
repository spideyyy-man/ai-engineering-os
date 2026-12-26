---
title: Transformers and LLMs
topic: Transformers
level: Intermediate
description: Tokens, self-attention and how a language model writes text one token at a time.
tags: Attention, Tokenization, LLM
---

# Quiz

## Why are attention scores divided by √d_k?

- [ ] To make them integers
- [x] To keep softmax gradients healthy
- [ ] To hide future tokens
- [ ] To shorten the context

> Dot products grow with vector size. Large scores push softmax to nearly 0 or 1, where gradients almost vanish.

## What does a causal mask prevent?

- [x] Attending to later tokens
- [ ] Overfitting
- [ ] Repeated tokens
- [ ] Long prompts

> A decoder learns to predict the next token, so it must not see the tokens that come later.

## Lowering temperature makes output…

- [ ] Longer
- [ ] More random
- [x] More predictable
- [ ] Cheaper per token

> A lower temperature gives likely tokens an even larger share, so the same choices come up more often.

## The text gets twice as long. How many attention scores are there now?

- [ ] The same number
- [ ] Twice as many
- [x] Four times as many
- [ ] Eight times as many

> Every token is compared with every other, so the number of scores grows with the square of the length.

## Which pair does BPE merge at each step of training?

- [x] The most frequent neighbouring pair
- [ ] The longest pair
- [ ] A random pair
- [ ] The first pair in the alphabet

> Merging the most frequent pair makes common words and word parts into single tokens.

## What does top-p = 0.9 do?

- [ ] Keeps 90 tokens
- [ ] Removes the likeliest 10%
- [ ] Sets the temperature to 0.9
- [x] Keeps the likeliest tokens that add up to 90%

> It keeps the smallest group of likely tokens whose probabilities reach 0.9, and cuts off the unlikely rest.

## Why does writing 1,234,567 with commas help some models add?

- [ ] Commas are cheaper than digits
- [ ] It turns the number into a word
- [ ] It switches on a calculator
- [x] The groups line up with thousands and ones

> Without commas, groups counted from the left depend on the length of the number. Commas group the digits from the right.
