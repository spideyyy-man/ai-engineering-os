---
title: Learning from rewards
minutes: 12
keywords: RLHF reinforcement learning human feedback reward model DPO preference reasoning alignment
---

Andrej Karpathy compares training to a textbook. Pretraining is reading the chapters, and SFT is studying solved examples. **Reinforcement learning (RL)** is doing the exercises: the model tries, checks the result and repeats what worked.

**When answers can be checked**, as in maths or code:

- Let the model write many solutions to one problem.
- Check each final answer automatically.
- Train on the solutions that were right, so similar ones become more likely.

Nobody shows the model how to think. In training like this, models found out for themselves that it helps to write longer solutions, to go back and to check a result.

**When answers cannot be checked**, as in a poem or a summary, people have to judge. They cannot read millions of texts, so they rank a few thousand, and a second network, the **reward model**, learns to predict their choice. The language model then trains against that network. This is **RLHF**, reinforcement learning from human feedback.

## Worked example

Suppose you want 1,000 updates, each with 1,000 prompts and 1,000 answers per prompt. That is **1 billion** answers to judge. With RLHF, people might rank 5 answers for each of 1,000 prompts: **5,000** answers. The reward model judges the rest.

The reward model learns from pairs. If it gives the better answer 2 points and the worse one 1 point:

- The chance it assigns to the human's choice is sigmoid(2 - 1) = **0.73**.
- The loss is -ln(0.73) = **0.31**. A larger gap in the right direction makes it smaller.

## Common mistakes

- Training against a reward model for too long. It is only an imitation of people. The language model finds texts that score high and make no sense, which is called **reward hacking**.
- Rewarding what is easy to measure. Reward length, and you get long answers.
- Assuming RLHF makes a model truthful. It teaches what people prefer, and people sometimes prefer a confident mistake.

## What the research shows

InstructGPT (2022) combined SFT and RLHF. People preferred the answers of a model with **1.3 billion** parameters to those of the original GPT-3 with **175 billion**. Gao et al. (2022) measured the limit: as training pushes the reward model's score up, true quality first rises and then falls. **DPO** (2023) is a simpler alternative that trains on the ranked pairs directly, without a separate reward model.

# Exercise

Write `preferenceLoss(better, worse)`, the loss of a reward model on one pair. The inputs are its scores for the answer people preferred and for the other one. Take the sigmoid of the difference, and return minus its natural logarithm.

```js starter
function preferenceLoss(better, worse) {
  // sigmoid(x) = 1 / (1 + Math.exp(-x))
  return worse - better;
}
```

```js solution
function preferenceLoss(better, worse) {
  const chance = 1 / (1 + Math.exp(worse - better));
  return -Math.log(chance);
}
```

```js checks
Number(preferenceLoss(1, 1).toFixed(3)) // => 0.693
Number(preferenceLoss(2, 1).toFixed(3)) // => 0.313
Number(preferenceLoss(1, 2).toFixed(3)) // => 1.313
Number(preferenceLoss(3, 0).toFixed(3)) // => 0.049
```

# Learn more

- video | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=7896s) | Andrej Karpathy | From 2:11:36: practice problems for models. Human feedback starts at 2:48.
- read | [Illustrating Reinforcement Learning from Human Feedback](https://huggingface.co/blog/rlhf) | Hugging Face | The three steps as diagrams.
- read | [Training language models to follow instructions with human feedback](https://arxiv.org/abs/2203.02155) | Ouyang et al., 2022 | The InstructGPT paper.
- read | [Scaling Laws for Reward Model Overoptimization](https://arxiv.org/abs/2210.10760) | Gao et al., 2022 | What happens when training pushes a reward model too far.
