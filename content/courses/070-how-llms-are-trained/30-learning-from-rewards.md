---
title: Learning from rewards
minutes: 11
keywords: RLHF reinforcement learning human feedback reward model DPO preference reasoning alignment
---

Supervised fine-tuning can only copy the answers it is shown. That is a limit in two cases: when people do not know which way of solving a problem suits a model best, and when they can tell a good poem from a bad one but cannot write the perfect example. In both, it is easier to **score** an answer than to write it.

Andrej Karpathy compares training to a textbook. Pretraining is reading the chapters, and SFT is studying solved examples. **Reinforcement learning (RL)** is doing the exercises: the model tries, checks the result and repeats what worked.

## When answers can be checked

In maths and code, a program can do the scoring:

```python
for problem in problems:
    answers = [model.sample(problem.question) for _ in range(16)]
    rewards = [1.0 if is_correct(a, problem) else 0.0 for a in answers]
    average = sum(rewards) / len(rewards)
    # Above average becomes more likely, below average less likely
    model.update(answers, [r - average for r in rewards])
```

This is a sketch: `sample` and `update` stand for a lot of code. The rewards themselves are easy to follow. Suppose 4 of the 16 answers are right:

```python run
import numpy as np

rewards = np.array([1, 0, 0, 1, 0, 0, 0, 0,
                    0, 0, 1, 0, 0, 1, 0, 0])

(rewards - rewards.mean()).reshape(2, 8)
```

The average is 0.25, so each right answer gets +0.75 and each wrong one -0.25.

## Watch it learn

A model knows three ways to solve a problem: guess, estimate, or work step by step. At first it uses each equally often. It is never told which one is best. It only sees whether its answers were right:

```python run
works = np.array([0.1, 0.3, 0.9])   # guess, estimate, step by step

def train(chance, updates=60):
    rng = np.random.default_rng(0)
    scores, history = np.zeros(len(chance)), []
    for _ in range(updates):
        p = np.exp(scores) / np.exp(scores).sum()
        history.append(p)
        ways = rng.choice(len(chance), size=16, p=p)      # 16 answers
        rewards = rng.random(16) < chance[ways]           # right or not
        for way, change in zip(ways, rewards - rewards.mean()):
            scores[way] += 0.1 * change
    return np.array(history)

train(works)[::10]    # every 10th update
```

Each row shows how often the model picks each way. The third one takes over, only because it pays off more often.

**Try it:** set all three chances to 0.9. The shares still wander a little, but only by luck: no way is better than another, so there is nothing to learn.

Nobody shows the model how to think. In training like this, models found out for themselves that it helps to write longer solutions, to go back and to check a result.

```check
For one problem, all 16 answers are right. What does the loop above learn from it?
- [ ] A lot, because every answer gets the full reward
- [x] Nothing, because no answer is better than the average
- [ ] To write shorter answers, because they are cheaper
- [ ] To avoid this problem, because it is too easy
> The average is 1, so every answer gets 1 - 1 = 0. The same happens when all 16 are wrong. Problems the model solves some of the time teach it the most.
```

To check it, set all three numbers in `works` to 1, and then to 0. Every row stays the same.

## When people have to judge

For a poem or a summary there is no test to run. People cannot read millions of texts, so they rank a few thousand, and a second network, the **reward model**, learns to predict their choice. The language model then trains against that network. This is **RLHF**, reinforcement learning from human feedback.

## Worked example

Suppose you want 1,000 updates, each with 1,000 prompts and 1,000 answers per prompt. That is **1 billion** answers to judge. With RLHF, people might rank 5 answers for each of 1,000 prompts: **5,000** answers. The reward model judges the rest.

The reward model learns from pairs. If it gives the better answer 2 points and the worse one 1 point:

- The chance it assigns to the human's choice is sigmoid(2 - 1) = **0.73**.
- The loss is -ln(0.73) = **0.31**. A larger gap in the right direction makes it smaller.

```check
The reward model now gives the same two answers 12 points and 11 points. What happens to the loss?
- [ ] It drops close to 0, because both scores are high
- [ ] It grows about ten times
- [x] It stays at 0.31
- [ ] It becomes negative
> Only the difference between the scores enters the loss, and it is still 1. So a reward of 12 has no meaning by itself. Compare scores for answers to the same prompt only.
```

## Which method when

| Method | You need | Suits |
|---|---|---|
| SFT | good example answers | format, tone, a first assistant |
| RL with checks | an automatic test | maths, code, tasks with a clear result |
| RLHF | rankings and a reward model | taste, helpfulness, safety |
| **DPO** | rankings only | the same as RLHF, with a simpler set-up |

DPO (direct preference optimisation, 2023) trains on the ranked pairs directly, without a separate reward model. If good examples and a clear prompt already solve your task, you need none of the last three.

## When the test can be tricked

Now the model finds a fourth way: an answer that always passes the test and never solves the task. For example, it prints exactly what the visible test expects. We train on `passes`, but what we want is `solves`:

```python run
passes = np.array([0.1, 0.3, 0.9, 1.0])
solves = np.array([0.1, 0.3, 0.9, 0.0])

history = train(passes, updates=400)
for update in [0, 25, 50, 100, 200, 399]:
    p = history[update]
    print(f"update {update:3}  passes {p @ passes:.2f}  solves {p @ solves:.2f}")
```

The test score climbs to 100%, while the share of tasks that are really solved falls from 33% to almost nothing. This is called **reward hacking**.

**Try it:** add hidden tests that catch half of the tricks, by changing the last number of `passes` to 0.5. The model now settles on working step by step and solves about 90%.

## Common mistakes

- Training against a reward model for too long. It is only an imitation of people. The language model finds texts that score high and make no sense. That is reward hacking too.
- Trusting an automatic test too much. If the tests are visible and few, a model can learn to pass exactly those tests without solving the task. Keep some hidden.
- Rewarding what is easy to measure. Reward length, and you get long answers.
- Assuming RLHF makes a model truthful. It teaches what people prefer, and people sometimes prefer a confident mistake.

## What the research shows

InstructGPT (2022) combined SFT and RLHF. People preferred the answers of a model with **1.3 billion** parameters to those of the original GPT-3 with **175 billion**. Gao et al. (2022) measured the limit in an experiment where a larger reward model played the part of the human judges. As training pushed up the score of the smaller reward model, the judge's score first rose and then fell.

# Objectives

- compute the reward each answer gets relative to its group
- compute the loss of a reward model on a ranked pair
- choose between SFT, RL with checks, RLHF and DPO for a given task
- recognise reward hacking from scores and samples

# Exercise

Write `preference_loss(better, worse)`, the loss of a reward model on one pair. The inputs are its scores for the answer people preferred and for the other one. Take the sigmoid of the difference `better - worse`, and return minus its natural logarithm. Do not round: the checks do that.

```python starter
import math

def preference_loss(better, worse):
    # sigmoid(x) = 1 / (1 + math.exp(-x))
    return worse - better
```

```python solution
import math

def preference_loss(better, worse):
    chance = 1 / (1 + math.exp(worse - better))
    return -math.log(chance)
```

```python checks
round(preference_loss(1, 1), 3)  # => 0.693
round(preference_loss(2, 1), 3)  # => 0.313
round(preference_loss(12, 11), 3)  # => 0.313
round(preference_loss(1, 2), 3)  # => 1.313
round(preference_loss(3, 0), 3)  # => 0.049
```

# Hints

- The loss is 0.693 when both scores are equal, because the sigmoid of 0 is 0.5 and -ln(0.5) is 0.693.
- `math.log` is the natural logarithm. Compute the sigmoid of `better - worse` first and store it in a variable.
- The sigmoid is `1 / (1 + math.exp(-x))`, where `x` is the difference. Put a minus in front of its logarithm.

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=7896s) | Andrej Karpathy | From 2:11:36: practice problems for models. Human feedback starts at 2:48.
- read | [Illustrating Reinforcement Learning from Human Feedback](https://huggingface.co/blog/rlhf) | Hugging Face | The three steps as diagrams.
- read | [Training language models to follow instructions with human feedback](https://arxiv.org/abs/2203.02155) | Ouyang et al., 2022 | The InstructGPT paper.
- read | [Scaling Laws for Reward Model Overoptimization](https://arxiv.org/abs/2210.10760) | Gao et al., 2022 | What happens when training pushes a reward model too far.
