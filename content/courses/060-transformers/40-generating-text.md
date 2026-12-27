---
title: Generating text
minutes: 13
keywords: temperature top-p top-k nucleus sampling greedy KV cache decoding inference
---

You ask the same question twice and get two different answers. This is normal. A language model never outputs a sentence. It outputs a probability for every token in its vocabulary, and something outside the model has to pick one. How you pick decides whether the text is dull, lively or nonsense.

## The loop

1. Run the model on the text so far. It gives a probability for each possible next token.
2. Pick one token and add it to the text.
3. Repeat until the model picks its special end token, or a length limit is reached.

If your answers stop in the middle of a sentence, the length limit came first.

Here is that loop with a very small model.

```widget
next-token
```

## Ways to pick

The model gives these probabilities for the next word after "The sky is": "blue" 0.5, "clear" 0.3, "grey" 0.15, "falling" 0.05.

- **Greedy** always takes the most likely token: "blue".
- **Sampling** draws at random, so "grey" comes up in 15% of cases.
- **Temperature** changes the shape of the distribution before drawing. Below 1 it becomes sharper, above 1 flatter. At 0 it is greedy.
- **Top-p** keeps the smallest set of likely tokens whose probabilities add up to at least `p`, and drops the rest.
- **Top-k** keeps a fixed number of tokens, `k`.

| | blue | clear | grey | falling |
|---|---|---|---|---|
| Original (temperature 1) | 0.50 | 0.30 | 0.15 | 0.05 |
| Temperature 0.5 | 0.68 | 0.25 | 0.06 | 0.01 |
| Temperature 2 | 0.38 | 0.29 | 0.21 | 0.12 |
| Top-p 0.8 | 0.625 | 0.375 | 0 | 0 |

Temperature divides the model's raw scores before softmax. That has the same effect as raising each probability to the power `1 / temperature` and rescaling:

```python
import numpy as np

def with_temperature(probs, temperature):
    p = np.array(probs) ** (1 / temperature)
    return p / p.sum()

print(with_temperature([0.5, 0.3, 0.15, 0.05], 0.5).round(2))   # [0.68 0.25 0.06 0.01]
```

Compare settings yourself in the [Model playground](/playground/model).

```widget
softmax-temperature
```

```check
The most likely token has a probability of 0.95. You sample with top-p = 0.9 and temperature 1. What can come out?
- [ ] Any token, but the first one in 95% of cases
- [ ] The first token in 90% of cases, and others in 10%
- [x] Only the most likely token
- [ ] No token, because 0.95 is above the limit
> The first token alone already reaches 0.9, so the set has only one member. Top-p adapts: it keeps few tokens when the model is sure and many when it is not. Top-k always keeps the same number.
```

## Choosing settings

| Task | Start with |
|---|---|
| extracting data, classifying, code | temperature 0 or close to it |
| chat, summaries | the provider's default |
| ideas, fiction | temperature around 1, with top-p to cut off the unlikely tail |

> [!NOTE]
> Not every model lets you choose. Some newer hosted models, especially those that think before they answer, reject or ignore temperature and top-p. Check the documentation of your model. With such a model, ask for variety or for short, factual answers in the prompt.

```check
A model at temperature 0 gives a wrong date for an event. You ask 10 more times. What do you expect?
- [ ] The right date in most answers, because temperature 0 is the most accurate
- [x] The same wrong date in nearly every answer
- [ ] Ten different dates, because the model does not know the answer
- [ ] No date, because the model now notices its doubt
> Temperature 0 makes the choice repeatable, not true. If the wrong date has the highest probability, it wins every time. To fix the fact, give the model a source to read.
```

## The KV cache

Each step needs the keys and values of all earlier tokens. They do not change, so the model stores them in a **KV cache** and computes only the new token's. Without it, every step would process the whole text again.

The price is memory that grows with the text. Take a model with 32 layers that stores 1,024 numbers for the key and 1,024 for the value, per token and layer, at 2 bytes each. That is 32 x 2,048 x 2 = 131,072 bytes, or 128 KB for each token. A chat of 8,000 tokens needs about 1 GB, and so does every other chat running at the same time.

## Common mistakes

- **Expecting identical output at temperature 0.** It is much more repeatable, but hosted models can still vary slightly.
- **Changing temperature and top-p together.** Change one at a time, or you will not know which one helped.
- **Using a high temperature to get "smarter" answers.** It gives more varied ones, and more errors.

## What the research shows

Holtzman et al. (2019) found that always aiming for the most likely text makes long passages bland and repetitive, even with a good model. Their fix was to sample only from the likeliest group of tokens, which is what top-p does today.

# Objectives

- compute the effect of temperature and top-p on a small distribution
- choose sampling settings for a task
- estimate the memory a KV cache needs

# Exercise

Write `top_p(probs, p)`. Go through the tokens from most to least likely and keep them until their probabilities add up to at least `p`. Set the rest to 0, and rescale so that the result adds up to 1. The result keeps the original order. Always keep at least one token, even if `p` is 0. If two tokens are equally likely, take the one that comes first.

```python starter
def top_p(probs, p):
    # Sort the positions by probability, so that each keeps its place
    order = sorted(range(len(probs)))
    ...
```

```python solution
def top_p(probs, p):
    order = sorted(range(len(probs)), key=lambda i: probs[i], reverse=True)
    kept = [0.0] * len(probs)
    total = 0.0
    for i in order:
        kept[i] = probs[i]
        total += probs[i]
        if total >= p:
            break
    return [x / total for x in kept]
```

```python checks
top_p([0.25, 0.5, 0.25], 0.5)  # => [0, 1, 0]
[round(x, 3) for x in top_p([0.25, 0.5, 0.25], 0.75)]  # => [0.333, 0.667, 0]
[round(x, 3) for x in top_p([0.125, 0.5, 0.25, 0.125], 0.75)]  # => [0, 0.667, 0.333, 0]
top_p([0.5, 0.25, 0.25], 1)  # => [0.5, 0.25, 0.25]
top_p([0.25, 0.75], 0)  # => [0, 1]
```

# Hints

- Sorting the probabilities themselves loses their places. Sort the positions 0, 1, 2… and give `sorted` a `key` that looks up the probability.
- Use `reverse=True` for the largest first. It leaves equal items in their original order. Sorting upwards and then turning the list round with `[::-1]` would put the later one first.
- Start with a result full of zeros. Add a token and its probability first, and *then* stop if the total has reached `p`. This way the first token is always kept. At the end, divide everything by the total.

# Learn more

- video | [Transformers, the tech behind LLMs](https://www.youtube.com/watch?v=wjZofJX0v4M&t=1342s) | 3Blue1Brown | From 22:22: softmax with temperature.
- read | [How to generate text](https://huggingface.co/blog/how-to-generate) | Hugging Face | Greedy search, beam search, top-k and top-p compared.
- read | [The Curious Case of Neural Text Degeneration](https://arxiv.org/abs/1904.09751) | Holtzman et al., 2019 | The paper behind top-p sampling.
