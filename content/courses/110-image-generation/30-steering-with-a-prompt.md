---
title: Steering with a prompt
minutes: 9
keywords: classifier-free guidance scale CFG negative prompt text-to-image conditioning
---

You ask for "a cat in a blue hat" and get a lovely cat without a hat. The image is realistic, so the model has done most of its job. It just did not take your words seriously enough. This lesson shows how a prompt enters the process, and the setting that controls how hard it pulls.

First, the prompt becomes vectors, and the network receives them at every step. In Stable Diffusion this happens through **cross-attention**: the image parts ask, and the words answer. Some newer models put image and text in one sequence, so that each can attend to the other.

## Asking twice

That alone is often too weak. **Classifier-free guidance** strengthens it by asking twice:

- once **with** the prompt,
- once **without** it.

The difference between the two answers is the effect of your words. Multiply it and add it back:

```python
guided = without + scale * (with_prompt - without)
```

For this to work, the prompt is left out of some training examples, so one network learns both cases.

A **negative prompt** takes the place of the empty one. The model is then pushed away from what you wrote there.

## Worked example

For one value, the network predicts 0.2 without the prompt and 0.5 with it:

- Scale 0 gives 0.2: the prompt is ignored.
- Scale 1 gives 0.5: ordinary conditioning.
- Scale 7.5 gives 0.2 + 7.5 x 0.3 = **2.45**: far past both, in the direction of the prompt.

Now watch what that does to finished images. This is the tiny world from the last lesson, where only -1 and 1 exist. Let 1 mean "with a hat". Of all images, half have a hat. Of the images whose caption says "hat", 80% have one, because captions are careless:

```python run
import numpy as np

def predict_noise(x, keep, hats):   # hats: share of images with a hat
    pull = x * np.sqrt(keep) / (1 - keep) + 0.5 * np.log(hats / (1 - hats))
    return (x - np.sqrt(keep) * np.tanh(pull)) / np.sqrt(1 - keep)

def generate(x, scale, steps=30):
    keeps = np.linspace(0.0001, 1, steps + 1)
    for keep, next_keep in zip(keeps, keeps[1:]):
        without = predict_noise(x, keep, 0.5)
        with_prompt = predict_noise(x, keep, 0.8)
        noise = without + scale * (with_prompt - without)
        image = (x - np.sqrt(1 - keep) * noise) / np.sqrt(keep)
        x = np.sqrt(next_keep) * image + np.sqrt(1 - next_keep) * noise
    return x

start = np.random.default_rng(0).normal(size=2000)
for scale in (0, 1, 3, 7.5):
    print(f"scale {scale:<4} {(generate(start, scale) > 0).mean():.0%} with a hat")
```

Scale 1 repeats the careless captions. A higher scale exaggerates the difference between the two predictions, and nearly every image gets its hat. That is also the price: the images become alike. Try a scale of -1, which pushes away from the prompt: about a quarter of the images have a hat, fewer than without any prompt.

```check
You set the scale to 1 and write "blurry" as the negative prompt. What does the negative prompt do?
- [ ] It works at full strength, because 1 means 100%
- [ ] It makes the image blurry, because the word is now used
- [x] Nothing, because it cancels out of the formula
- [ ] It works at half strength, together with the main prompt
> With scale 1 the formula is negative + (prompt - negative), which is just the prediction for the prompt. A negative prompt needs a scale above 1. Many programs even skip the second prediction at scale 1.
```

Each step now needs two predictions. An image with 30 steps takes **60** of them. That is why some models are trained to copy the guided result in a single pass, and others to need only a few steps. In such models a negative prompt often has no effect, so read the model's page.

```check
Model A uses 30 steps with guidance. Model B was trained to need 4 steps and only one prediction in each. If one prediction takes the same time in both, how much faster is B?
- [ ] 4 times
- [ ] 7.5 times
- [x] 15 times
- [ ] 30 times
> A needs 30 x 2 = 60 predictions and B needs 4. Counting only the steps gives 7.5 and misses the second prediction.
```

## Choosing a scale

For Stable Diffusion, 7 to 8.5 is a common choice. Other models use other ranges, so start from the documented default.

| Scale | Effect |
|---|---|
| Too low | varied images that follow the prompt loosely |
| About right | follows the prompt and looks natural |
| Too high | harsh colours, and images that look alike |

Papers sometimes write the formula differently, so that their 0 is the 1 used here. Check which version a program means before you copy a number.

To find a good value, fix the seed and create the same image with 4 or 5 scales side by side. Change nothing else.

## Common mistakes

- Raising the scale to repair an unclear prompt. Say what should be in the picture first.
- Writing "no people" in the main prompt. The word "people" can bring them in. Put "people" in the negative prompt, if the model has one.
- Publishing results without checks. Look at text and hands, and at whether the image copies a real person or a brand. Label generated images where people could be misled.

## What the research shows

Ho and Salimans (2022) showed that this mix of two predictions trades variety for quality, much as a low temperature does for text. Before that, the same effect needed a separately trained image classifier.

# Objectives

- compute a guided prediction for any scale
- predict what a scale of 0, 1 or a very high value does to an image
- count the network runs an image costs with and without guidance

# Exercise

Write `guide(without, with_prompt, scale)`. The first two are lists of the same length: the predictions without and with the prompt. For each value, start from the prediction without the prompt and add `scale` times the difference that the prompt makes. Return a new list.

```python starter
def guide(without, with_prompt, scale):
    # Makes the prediction larger, but not the effect of the prompt
    return [x * scale for x in with_prompt]
```

```python solution
def guide(without, with_prompt, scale):
    return [base + scale * (target - base) for base, target in zip(without, with_prompt)]
```

```python checks
guide([0.2], [0.5], 7.5)  # => [2.45]
guide([1, 2], [3, 1], 0)  # => [1, 2]
guide([1, 2], [3, 1], 1)  # => [3, 1]
guide([4, 0], [4, 1], 8)  # => [4, 8]
```

# Hints

- Scale 0 must return the first list and scale 1 the second. Use these two cases to test your formula.
- The formula from the lesson works on NumPy arrays. With plain lists, `with_prompt - without` raises a `TypeError`, so work on one pair of values at a time.
- `zip(without, with_prompt)` gives you the pairs. For each one, compute `base + scale * (target - base)`.

# Learn more

- video | [But how do AI images and videos actually work?](https://www.youtube.com/watch?v=iv-5mZ_9CPY&t=1665s) | Welch Labs for 3Blue1Brown | From 27:45: why the prompt alone is not enough, and how guidance helps.
- read | [Stable Diffusion with Diffusers](https://huggingface.co/blog/stable_diffusion) | Hugging Face | Seeds, steps and guidance scale in code.
- read | [Classifier-Free Diffusion Guidance](https://arxiv.org/abs/2207.12598) | Ho and Salimans, 2022 | The paper behind the guidance scale.
- read | [Scaling Rectified Flow Transformers](https://arxiv.org/abs/2403.03206) | Esser et al., 2024 | The design behind Stable Diffusion 3, where words and image parts attend to each other.
