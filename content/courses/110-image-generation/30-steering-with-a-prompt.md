---
title: Steering with a prompt
minutes: 10
keywords: classifier-free guidance scale CFG negative prompt text-to-image conditioning
---

So far the model draws *something* realistic. To make it draw what you want, the prompt becomes vectors, and the network receives them at every step, usually through **cross-attention**: the image parts ask, and the words answer.

That alone is often too weak. The model can make a realistic picture and quietly ignore half of the prompt. **Classifier-free guidance** fixes this by asking twice:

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

Each step now needs two predictions. An image with 30 steps takes **60** of them, which is why some newer models are trained to need fewer steps or no second pass.

## Choosing a scale

For Stable Diffusion, 7 to 8.5 is a common choice. Lower values give more variety and follow the prompt less. Very high values give harsh colours and images that look alike. Other models use other ranges, so start from the documented default.

## Common mistakes

- Raising the scale to repair an unclear prompt. Say what should be in the picture first.
- Writing "no people" in the main prompt. The word "people" can bring them in. Put it in the negative prompt, if the model has one.
- Publishing results without checks. Look at text and hands, and at whether the image copies a real person or a brand. Label generated images where people could be misled.

## What the research shows

Ho and Salimans (2022) showed that this mix of two predictions trades variety for quality, much as a low temperature does for text. Before that, the same effect needed a separately trained image classifier.

# Exercise

Write `guide(without, withPrompt, scale)`. For each value, start from the prediction without the prompt and add `scale` times the difference that the prompt makes.

```js starter
function guide(without, withPrompt, scale) {
  return withPrompt.map((x) => x * scale);
}
```

```js solution
function guide(without, withPrompt, scale) {
  return without.map((x, i) => x + scale * (withPrompt[i] - x));
}
```

```js checks
guide([1], [3], 2) // => [5]
guide([1, 2], [3, 1], 0) // => [1,2]
guide([1, 2], [3, 1], 1) // => [3,1]
guide([4, 0], [4, 1], 8) // => [4,8]
```

# Learn more

- video | [But how do AI images and videos actually work?](https://www.youtube.com/watch?v=iv-5mZ_9CPY&t=1665s) | Welch Labs for 3Blue1Brown | From 27:45: why the prompt alone is not enough, and how guidance helps.
- read | [Stable Diffusion with Diffusers](https://huggingface.co/blog/stable_diffusion) | Hugging Face | Seeds, steps and guidance scale in code.
- read | [Classifier-Free Diffusion Guidance](https://arxiv.org/abs/2207.12598) | Ho and Salimans, 2022 | The paper behind the guidance scale.
