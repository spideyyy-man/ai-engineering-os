---
title: Reasoning models
minutes: 9
keywords: thinking tokens test-time compute o1 R1 self-consistency
---

Ask someone for 17 x 24 and allow them no pause: they will guess. A language model that must answer at once is in the same position. Every token gets the same fixed amount of computing, so a hard question gets no more thought than an easy one, unless the model can write more tokens first.

A **reasoning model** writes intermediate steps before it answers. Each step becomes part of the context for the next one, so a hard problem is spread over many small predictions instead of one big jump.

There are two ways to get this:

- **At training time**: reinforcement learning rewards the model when its final answer is right. This works best where answers can be checked, as in maths and code.
- **At run time**: spend more computing on one question. The simplest way is to ask several times and take the most frequent answer, called **self-consistency**.

## What thinking costs

You pay for the thinking tokens as output, and you wait for them. Suppose output costs 10 dollars per million tokens:

- A direct answer of 300 tokens costs 0.003 dollars.
- The same answer after 4,000 tokens of thinking costs 0.043 dollars, about **14 times** as much.

Many models let you set how much they think. Start low, and raise it only where your tests show a gain.

| Task | Extra thinking |
|---|---|
| Looking up or copying a fact, sorting messages, rewriting a sentence | rarely pays off |
| Several rules that affect each other, planning, maths, finding a bug | often pays off |
| A fact the model does not know | does not help; give it the source |

```check
You limit the output to 4,000 tokens. The model thinks for 3,800 tokens, and the full answer needs 500. Thinking counts towards the limit. What do you see?
- [ ] The full answer, because thinking is counted separately
- [x] An answer that stops in the middle
- [ ] An error before the model starts
- [ ] A shorter answer, because the model plans for the limit
> Only 200 tokens are left for the answer. This looks like a weak model, but the cause is the limit. Check the reason the reply stopped, then raise the limit or lower the amount of thinking.
```

## Worked example

A model gets a kind of problem right in 60% of tries. Ask it 5 times and take the majority. Here random numbers play the model. Each row of the picture is a question, and each filled cell a right try:

```python run
import numpy as np

rng = np.random.default_rng(0)
chance, tries, questions = 0.60, 5, 10_000

right = rng.random((questions, tries)) < chance
# shared = rng.random((questions, 1)) < 0.5
# right = np.where(shared, right[:, :1], right)

print("one try:      ", right[:, 0].mean())
print("majority vote:", (right.sum(axis=1) > tries / 2).mean())
right[:10]
```

A row with at least 3 filled cells is a win for the vote. The exact chance is about **68%**, so you pay for 5 calls to gain 8 points. Then try this:

- Set `tries` to 25. The vote gets better, and the bill grows faster.
- Remove the two `#` signs. Now half of the questions get the same reply every time, right or wrong. About half of the gain is gone.

Real models are like the second case, because they tend to repeat the same mistake. Measure the gain on your own tasks.

```check
On another kind of yes/no question, the model is right in only 40% of tries. What does a majority vote over 5 tries do?
- [ ] It raises the score to about 60%, because errors cancel out
- [ ] It leaves the score at 40%, because voting adds no knowledge
- [ ] It raises the score to about 48%
- [x] It lowers the score to about 32%
> Voting strengthens whatever the model tends to say. Below 50% on a yes/no question, that is the wrong answer: the chance of 3 or more right out of 5 is about 32%. With many possible wrong answers, the errors spread out and voting can still help.
```

## Prompting a reasoning model

Give the goal, the limits and what a finished answer looks like. Leave out the list of steps, because the model makes its own, and yours may be worse. Asking it to "think step by step" brings little, as it does so anyway.

## Common mistakes

- Using a reasoning model for everything. For a short lookup you only pay more and wait longer.
- Giving no room for the answer. Thinking tokens often count towards the output limit, and the answer is then cut off.
- Treating the written steps as proof. Check the result itself, with code or a source.

## What the research shows

- Wang et al. (2022) let a large model solve school maths problems many times and took the most frequent answer. The share of right answers rose from 56.5% to 74.4%.
- DeepSeek (2025) trained a model called R1-Zero with rewards alone, and it learned to check and correct its own steps. For the final R1, the team first added a few thousand worked examples, partly because the text of R1-Zero was hard to read.
- A study by Anthropic (2025) gave reasoning models hints and looked at whether they admitted using them. They often did so in **fewer than 20%** of the cases where the hint had been used. The steps do not show everything that led to the answer.

# Objectives

- estimate what thinking adds to the cost of a request
- predict when a majority vote raises the score and when it lowers it
- find out whether a poor reply was cut off by the output limit

# Exercise

Write `vote(answers)` for self-consistency: return the most frequent answer. An entry is a string or a number, or `None` if that reply was cut off before the answer. Ignore the `None` entries. If two answers are equally frequent, return the one that appears first in the list. Return `None` if there is no answer at all. The number 0 and an empty string are answers like any other.

```python starter
from collections import Counter

def vote(answers):
    counts = Counter(answers)
    ...
```

```python solution
from collections import Counter

def vote(answers):
    counts = Counter(answer for answer in answers if answer is not None)
    return max(counts, key=counts.get, default=None)
```

```python checks
vote(["12", "15", "12"])  # => "12"
vote(["a", "b", "b", "a"])  # => "a"
vote([None, "7", None])  # => "7"
vote([5, 0, 0])  # => 0
vote([None, None])  # => None
vote([])  # => None
```

# Hints

- Drop the `None` entries before you count. Test with `answer is not None`: a plain `if answer` would also drop 0 and the empty string.
- A `Counter` keeps its keys in the order they were first seen, and `max` returns the first of several equal keys. So `max(counts, key=counts.get)` settles ties as asked. `max(set(answers), ...)` does not, because a set has no fixed order.
- `max` raises a `ValueError` if there is nothing to compare. Its `default` argument gives the result for that case.

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=8082s) | Andrej Karpathy | From 2:14:42: reinforcement learning, then DeepSeek-R1 at 2:27:47.
- read | [Understanding Reasoning LLMs](https://magazine.sebastianraschka.com/p/understanding-reasoning-llms) | Sebastian Raschka | Four ways to build a reasoning model.
- read | [DeepSeek-R1](https://arxiv.org/abs/2501.12948) | DeepSeek-AI, 2025 | Reasoning learned from rewards.
- read | [Reasoning Models Don't Always Say What They Think](https://arxiv.org/abs/2505.05410) | Chen et al., 2025 | The study with the hints.
- read | [Self-Consistency Improves Chain of Thought Reasoning in Language Models](https://arxiv.org/abs/2203.11171) | Wang et al., 2022 | How much a majority vote can add.
