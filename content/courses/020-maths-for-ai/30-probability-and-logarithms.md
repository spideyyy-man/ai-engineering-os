---
title: Probability and logarithms
minutes: 11
keywords: bayes theorem conditional probability log likelihood perplexity base rate
---

Your new filter catches 90% of attacks, and yet most of the messages it flags are harmless. The filter is not broken. Both facts can be true at once, and this lesson shows why. It also explains why the losses that train models are full of logarithms.

## Probability in two rules

- A probability is a number from 0 to 1. The probabilities of all possible outcomes add up to 1. A language model gives exactly that: one probability for every token it could write next.
- To get the probability of several things in a row, multiply. If the first token has probability 0.5 and the second, after that first one, has 0.2, the pair has 0.5 x 0.2 = 0.1.

A **conditional probability** answers a narrower question: how likely is A, *given* that B happened? The order matters. "Given an attack, how likely is a flag?" and "given a flag, how likely is an attack?" are different questions with different answers.

## Worked example: a filter

1 message in 100 is an attack. Your filter flags 90% of attacks, but also 5% of normal messages. Count what happens in 1,000 messages:

| | Flagged | Not flagged | Total |
|---|---|---|---|
| Attack | 9 | 1 | 10 |
| Normal | 49.5 | 940.5 | 990 |
| Total | 58.5 | 941.5 | 1,000 |

Of the 58.5 flagged messages, 9 are attacks: `9 / 58.5`, or about **15%**.

This is **Bayes' theorem** done by counting. When something is rare, even a good test gives mostly false alarms, because the few errors on a very large group outnumber the hits in a small one.

You can also let chance do the counting, with 100,000 random messages:

```python run
import numpy as np

rng = np.random.default_rng(0)
n = 100_000
attack = rng.random(n) < 0.01
flagged = np.where(attack, rng.random(n) < 0.9, rng.random(n) < 0.05)

print("attacks among the flagged:", attack[flagged].mean().round(3))

# rows: attack, normal   columns: flagged, not flagged
np.array([[(attack & flagged).sum(), (attack & ~flagged).sum()],
          [(~attack & flagged).sum(), (~attack & ~flagged).sum()]])
```

`attack[flagged]` keeps only the flagged messages. That is what "given a flag" means: throw the rest away, then count.

```check
The same filter now runs where 1 message in 10 is an attack. How likely is a flagged message to be an attack?
- [ ] About 15%, because the filter has not changed
- [ ] About 90%, because it flags 90% of attacks
- [x] About 67%, because attacks are more common
- [ ] About 10%, because that is the share of attacks
> Of 1,000 messages, 100 are attacks and 90 of those are flagged. Of the 900 normal ones, 45 are flagged. 90 / 135 is about 67%. The filter is the same, but the answer depends on how common attacks are.
```

**Try it:** change `0.01` to `0.1` in the block above and compare. Then make attacks rarer until 99 of 100 flags are false. That happens at about 1 attack in 1,800 messages.

## Why logarithms

The probability of a whole text is the product of the probabilities of its tokens. That product soon becomes too small for a computer to store:

```python run
import math

for n in [10, 100, 300, 400]:
    print(f"{n} tokens: {0.1 ** n:.0e}  log: {n * math.log(0.1):.1f}")
```

At 400 tokens, the probability is stored as 0 and the true value is lost. The logarithm is an ordinary number.

A **logarithm** turns products into sums: `log(a * b) = log(a) + log(b)`. So we add logarithms instead of multiplying probabilities. In AI, `log` nearly always means the **natural** logarithm, the reverse of `exp`: `exp(log(x)) = x`.

| `p` | 1 | 0.9 | 0.5 | 0.1 | 0.01 |
|---|---|---|---|---|---|
| `-log(p)` | 0 | 0.11 | 0.69 | 2.30 | 4.61 |

The logarithm of a probability is never above 0, so we put a minus sign in front. Read `-log(p)` as **surprise**: 0 for something certain, and large for something the model thought unlikely.

## Worked example: perplexity

A model gives the four tokens of a text the probabilities 0.5, 0.25, 0.5 and 0.1.

```python run
p = np.array([0.5, 0.25, 0.5, 0.1])
surprise = -np.log(p)

print("average surprise:", surprise.mean().round(2))
p, surprise
```

The average is about 1.27. To turn it back from a logarithm, apply `exp`: `exp(1.27)` is about **3.6**.

That is the **perplexity**. On average, the model was as unsure as if it had to choose between 3.6 equally likely tokens. Lower is better.

**Try it:** change the last probability to 0.001. One surprising token lifts the average to 2.42, although the other three have not changed.

```check
A model has learned nothing: it gives each of its 50,000 tokens the same probability. What is its perplexity?
- [ ] 1, because all tokens are equal
- [x] 50,000, because it chooses between all of them
- [ ] About 10.8, the logarithm of 50,000
- [ ] 0, because it has no information
> Every token has the surprise log(50,000), about 10.8, and exp turns that back into 50,000. A perfect model that is always certain and right would have a perplexity of 1.
```

> [!WARNING]
> Compare perplexities only on the same text and with the same tokenizer. A model that cuts text into smaller pieces has easier choices for each piece, so its number looks better.

## Common mistakes

- **Swapping the condition.** "90% of attacks are flagged" does not mean "90% of flagged messages are attacks".
- **Forgetting how rare the thing is.** Ask for the share of attacks before you judge the filter.
- **Taking the logarithm of 0.** It is minus infinity. If a model can give a probability of exactly 0, one token can ruin the whole average.

# Objectives

- work out what a positive test means by counting cases
- explain why losses add logarithms instead of multiplying probabilities
- compute and interpret the perplexity of a short text

# Exercise

Write `perplexity(probabilities)`: `exp` of the average of `-log(p)`. The list has at least one entry, and every probability is above 0. It must also work for long texts, where the product of all probabilities is too small to store. Do not round.

```python starter
import math


def perplexity(probabilities):
    # Multiplying 2,000 probabilities gives 0, so add logarithms
    ...
```

```python solution
import math
from statistics import fmean


def perplexity(probabilities):
    return math.exp(fmean(-math.log(p) for p in probabilities))
```

```python checks
perplexity([0.5, 0.5])  # => 2
perplexity([1, 1, 1])  # => 1
round(perplexity([0.5, 0.25, 0.5, 0.1]), 2)  # => 3.56
perplexity([0.1] * 2000)  # => 10
```

# Hints

- Follow the three steps of the worked example: surprises, average, `exp`.
- In Python, `math.log` with one argument is the natural logarithm, and its reverse is `math.exp`. `math.log2` and `math.log10` use other bases and do not go with `exp`.
- Add up `-math.log(p)` for all probabilities and divide by how many there are. `statistics.fmean` does both. Apply `math.exp` last, to the average.

# Learn more

- video | [Bayes theorem, the geometry of changing beliefs](https://www.youtube.com/watch?v=HZGCoVF3YvM) | 3Blue1Brown | The filter example, as a picture.
- video | [A Short Introduction to Entropy, Cross-Entropy and KL-Divergence](https://www.youtube.com/watch?v=ErfnhcEV1O8) | Aurélien Géron | From probabilities to the loss. The description corrects two slips.
- read | [Mathematics for Machine Learning](https://mml-book.github.io/) | Deisenroth, Faisal and Ong | A free textbook, with a chapter on probability.
