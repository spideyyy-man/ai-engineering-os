---
title: Reasoning models
minutes: 10
keywords: thinking tokens test-time compute o1 R1 self-consistency
---

A **reasoning model** writes intermediate steps before it answers. Each step becomes part of the context for the next one, so a hard problem is spread over many small predictions instead of one big jump.

There are two ways to get this:

- **At training time**: reinforcement learning rewards the model when its final answer is right. This works best where answers can be checked, as in maths and code.
- **At run time**: spend more computing on one question. The simplest way is to ask several times and take the most frequent answer.

You pay for the thinking tokens and you wait for them. Many models let you set how much they think.

## Worked example

A model gets a kind of problem right in 60% of tries. Ask it 5 times and take the majority:

- The majority is right if at least 3 of the 5 answers are right.
- If the tries are independent, that happens in about **68%** of cases.
- You pay for 5 calls to gain 8 points.

Real tries are not independent, because a model tends to repeat the same mistake. Measure the gain on your own tasks.

## Common mistakes

- Using a reasoning model for everything. For a short lookup you only pay more and wait longer.
- Giving no room for the answer. Thinking tokens often count towards the output limit, and the answer is then cut off.
- Treating the written steps as proof. Check the result itself, with code or a source.

## What the research shows

DeepSeek-R1 (2025) learned to check and correct its own steps through reinforcement learning, without people writing the reasoning for it. A study by Anthropic (2025) gave reasoning models hints and looked at whether they admitted using them. In most settings they did so in **fewer than 20%** of the cases where the hint had been used, so the steps do not show everything that led to the answer.

# Exercise

Write `vote(answers)`: return the most frequent answer. If two are equally frequent, return the one that came first.

```js starter
function vote(answers) {
  // Count each answer, then pick the best
}
```

```js solution
function vote(answers) {
  const counts = new Map();
  for (const a of answers) counts.set(a, (counts.get(a) ?? 0) + 1);
  return [...counts].reduce((best, next) => (next[1] > best[1] ? next : best))[0];
}
```

```js checks
vote(["12", "15", "12"]) // => "12"
vote(["a", "b", "b", "a"]) // => "a"
vote([7]) // => 7
vote(["x", "y", "z", "z"]) // => "z"
```

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=8082s) | Andrej Karpathy | From 2:14:42: reinforcement learning, then DeepSeek-R1 at 2:27:47.
- read | [Understanding Reasoning LLMs](https://magazine.sebastianraschka.com/p/understanding-reasoning-llms) | Sebastian Raschka | Four ways to build a reasoning model.
- read | [DeepSeek-R1](https://arxiv.org/abs/2501.12948) | DeepSeek-AI, 2025 | Reasoning learned from rewards.
- read | [Reasoning Models Don't Always Say What They Think](https://arxiv.org/abs/2505.05410) | Chen et al., 2025 | The study with the hints.
